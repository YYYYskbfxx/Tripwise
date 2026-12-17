import Foundation
import CoreLocation

struct TripPlace: Identifiable, Codable, Hashable {
    var id: String
    var name: String
    var type: String
    var area: String
    var lng: Double
    var lat: Double
    var duration: Int
    var priority: Int
    var saved: Bool
    var why: String

    var coordinate: CLLocationCoordinate2D {
        CLLocationCoordinate2D(latitude: lat, longitude: lng)
    }

    static func catalog(city: String) -> [TripPlace] {
        if city == "成都" {
            return [
                TripPlace(id: "panda", name: "成都大熊猫繁育研究基地", type: "景点", area: "成华", lng: 104.138176, lat: 30.740573, duration: 130, priority: 3, saved: true, why: "想看熊猫"),
                TripPlace(id: "kuanzhai", name: "宽窄巷子", type: "景点", area: "青羊", lng: 104.055, lat: 30.662, duration: 80, priority: 2, saved: true, why: "体验老成都街巷"),
                TripPlace(id: "hotpot", name: "奎星楼火锅", type: "美食", area: "青羊", lng: 104.058, lat: 30.665, duration: 90, priority: 3, saved: true, why: "想吃火锅"),
                TripPlace(id: "museum_cd", name: "成都博物馆", type: "人文", area: "锦江", lng: 104.065, lat: 30.657, duration: 110, priority: 2, saved: true, why: "了解城市历史"),
                TripPlace(id: "taikoo", name: "太古里", type: "景点", area: "锦江", lng: 104.080, lat: 30.652, duration: 75, priority: 1, saved: true, why: "顺路逛逛"),
                TripPlace(id: "tea_cd", name: "人民公园茶馆", type: "人文", area: "青羊", lng: 104.054, lat: 30.659, duration: 75, priority: 2, saved: true, why: "慢下来喝茶"),
                TripPlace(id: "noodle_cd", name: "老成都担担面", type: "美食", area: "锦江", lng: 104.066, lat: 30.655, duration: 55, priority: 1, saved: false, why: "当地小吃")
            ]
        }
        return [
            TripPlace(id: "wall", name: "西安城墙", type: "景点", area: "南门", lng: 108.946911, lat: 34.251945, duration: 90, priority: 3, saved: true, why: "想看傍晚的城墙"),
            TripPlace(id: "noodles", name: "三根电杆陕菜馆", type: "美食", area: "南门", lng: 108.946188, lat: 34.256137, duration: 65, priority: 2, saved: true, why: "想吃本地菜"),
            TripPlace(id: "bell", name: "钟楼", type: "景点", area: "钟楼", lng: 108.942, lat: 34.261, duration: 55, priority: 2, saved: true, why: "第一次来西安"),
            TripPlace(id: "museum", name: "陕西历史博物馆", type: "人文", area: "小寨", lng: 108.953, lat: 34.222, duration: 120, priority: 3, saved: true, why: "对历史很感兴趣"),
            TripPlace(id: "market", name: "洒金桥", type: "美食", area: "老城", lng: 108.934, lat: 34.267, duration: 75, priority: 2, saved: true, why: "想边逛边吃"),
            TripPlace(id: "tower", name: "大雁塔", type: "景点", area: "曲江", lng: 108.964, lat: 34.218, duration: 75, priority: 1, saved: true, why: "有时间就去"),
            TripPlace(id: "teahouse", name: "老城茶馆", type: "人文", area: "南门", lng: 108.946, lat: 34.255, duration: 65, priority: 1, saved: false, why: "适合雨天休息"),
            TripPlace(id: "gallery", name: "小寨艺术空间", type: "人文", area: "小寨", lng: 108.953, lat: 34.231, duration: 70, priority: 1, saved: false, why: "室内替代体验")
        ]
    }
}

struct RouteStop: Identifiable, Codable, Hashable {
    var id: String
    var start: Int
    var transit: Int
    var distanceKm: Double?
}

struct AgentStop: Codable {
    var id: String
    var reason: String
}

struct AgentDay: Codable {
    var day: Int
    var theme: String
    var stops: [AgentStop]
}

struct AgentResponse: Codable {
    var route: [[RouteStop]]
    var summary: String
    var days: [AgentDay]
    var tips: String
    var model: String
}
