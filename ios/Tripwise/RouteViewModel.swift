import Foundation
import CoreLocation

@MainActor
final class RouteViewModel: ObservableObject {
    @Published var city: String {
        didSet {
            places = TripPlace.catalog(city: city)
            route = []
            summary = ""
            savePreferences()
        }
    }
    @Published var days: Int { didSet { savePreferences() } }
    @Published var pace: String { didSet { savePreferences() } }
    @Published var theme: String { didSet { savePreferences() } }
    @Published var transport: String { didSet { savePreferences() } }
    @Published var start: String { didSet { savePreferences() } }
    @Published var places: [TripPlace]
    @Published var route: [[RouteStop]] = []
    @Published var summary = ""
    @Published var dayThemes: [String] = []
    @Published var tips = ""
    @Published var isLoading = false
    @Published var errorMessage: String?

    private let defaults = UserDefaults.standard

    init() {
        let initialCity = defaults.string(forKey: "tripwise.city") ?? "西安"
        city = initialCity
        days = max(1, min(5, defaults.integer(forKey: "tripwise.days") == 0 ? 2 : defaults.integer(forKey: "tripwise.days")))
        pace = defaults.string(forKey: "tripwise.pace") ?? "balanced"
        theme = defaults.string(forKey: "tripwise.theme") ?? "mixed"
        transport = defaults.string(forKey: "tripwise.transport") ?? "walk"
        start = defaults.string(forKey: "tripwise.start") ?? "09:30"
        places = TripPlace.catalog(city: initialCity)
        if let data = defaults.data(forKey: "tripwise.route"),
           let savedRoute = try? JSONDecoder().decode([[RouteStop]].self, from: data) {
            route = savedRoute
        }
        summary = defaults.string(forKey: "tripwise.summary") ?? ""
        dayThemes = defaults.stringArray(forKey: "tripwise.dayThemes") ?? []
        tips = defaults.string(forKey: "tripwise.tips") ?? ""
    }

    private func savePreferences() {
        defaults.set(city, forKey: "tripwise.city")
        defaults.set(days, forKey: "tripwise.days")
        defaults.set(pace, forKey: "tripwise.pace")
        defaults.set(theme, forKey: "tripwise.theme")
        defaults.set(transport, forKey: "tripwise.transport")
        defaults.set(start, forKey: "tripwise.start")
    }

    private func saveRoute() {
        defaults.set(try? JSONEncoder().encode(route), forKey: "tripwise.route")
        defaults.set(summary, forKey: "tripwise.summary")
        defaults.set(dayThemes, forKey: "tripwise.dayThemes")
        defaults.set(tips, forKey: "tripwise.tips")
    }

    private func score(_ place: TripPlace) -> Int {
        var value = place.priority * 10
        if theme == "food" && place.type == "美食" { value += 7 }
        if theme == "classic" && place.type == "景点" { value += 7 }
        if theme == "mixed" && place.type == "人文" { value += 2 }
        return value
    }

    private func distanceKm(_ a: TripPlace, _ b: TripPlace) -> Double {
        let rad = { value in value * Double.pi / 180 }
        let dLat = rad(b.lat - a.lat)
        let dLng = rad(b.lng - a.lng)
        let h = sin(dLat / 2) * sin(dLat / 2) + cos(rad(a.lat)) * cos(rad(b.lat)) * sin(dLng / 2) * sin(dLng / 2)
        return 6371 * 2 * asin(sqrt(h))
    }

    private func schedule(_ ids: [[String]]) -> [[RouteStop]] {
        let byId = Dictionary(uniqueKeysWithValues: places.map { ($0.id, $0) })
        let startParts = start.split(separator: ":").compactMap { Int($0) }
        let initialMinutes = startParts.count == 2 ? startParts[0] * 60 + startParts[1] : 570
        return ids.map { day in
            var time = initialMinutes
            var previous: TripPlace?
            return day.compactMap { id in
                guard let place = byId[id] else { return nil }
                let km = previous.map { distanceKm($0, place) } ?? 0
                let transit = previous == nil ? 0 : max(10, Int((km * (transport == "taxi" ? 4 : 7) + 8).rounded()))
                time += transit
                let stop = RouteStop(id: id, start: time, transit: transit, distanceKm: km)
                time += place.duration + 18
                previous = place
                return stop
            }
        }
    }

    func generateRule() {
        let limit = ["relaxed": 2, "balanced": 3, "full": 4][pace] ?? 3
        let selected = places.filter(\.saved).sorted { score($0) > score($1) }.prefix(limit * days)
        var buckets = Array(repeating: [String](), count: days)
        for (index, place) in selected.enumerated() {
            buckets[index % days].append(place.id)
        }
        route = schedule(buckets)
        summary = "规则路线：优先保留高优先级地点，按偏好与每天节奏分配 \(route.flatMap { $0 }.count) 个停留点。"
        dayThemes = []
        tips = "当前为可离线运行的规则路线。"
        errorMessage = nil
        saveRoute()
    }

    func generateAgent() async {
        isLoading = true
        errorMessage = nil
        defer { isLoading = false }
        do {
            let selected = places.filter(\.saved)
            guard !selected.isEmpty else {
                errorMessage = "请先选择至少一个地点"
                return
            }
            let body: [String: Any] = [
                "city": city,
                "days": days,
                "pace": pace,
                "theme": theme,
                "start": start,
                "transport": transport,
                "fallback": "keep",
                "places": selected.map { place in
                    [
                        "id": place.id,
                        "name": place.name,
                        "type": place.type,
                        "area": place.area,
                        "lng": place.lng,
                        "lat": place.lat,
                        "duration": place.duration,
                        "priority": place.priority,
                        "saved": place.saved,
                        "why": place.why
                    ]
                }
            ]
            var request = URLRequest(url: URL(string: "http://127.0.0.1:8000/api/travel-agent")!)
            request.httpMethod = "POST"
            request.setValue("application/json", forHTTPHeaderField: "content-type")
            request.httpBody = try JSONSerialization.data(withJSONObject: body)
            request.timeoutInterval = 65
            let (data, response) = try await URLSession.shared.data(for: request)
            guard let http = response as? HTTPURLResponse else { throw URLError(.badServerResponse) }
            guard http.statusCode == 200 else {
                let message = (try? JSONSerialization.jsonObject(with: data) as? [String: Any])?["error"] as? String
                throw NSError(domain: "TripwiseAgent", code: http.statusCode, userInfo: [NSLocalizedDescriptionKey: message ?? "Agent 返回 \(http.statusCode)"])
            }
            let result = try JSONDecoder().decode(AgentResponse.self, from: data)
            route = result.route
            summary = result.summary
            dayThemes = result.days.map { $0.theme }
            tips = result.tips
            saveRoute()
        } catch {
            generateRule()
            errorMessage = "Agent 连接失败，已使用规则路线：\(error.localizedDescription)"
        }
    }
}
