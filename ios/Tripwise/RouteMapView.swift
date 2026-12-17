import SwiftUI
import MapKit

private struct MapStop: Identifiable {
    let id: String
    let name: String
    let coordinate: CLLocationCoordinate2D
    let index: Int
}

private struct DayMapRoute: Identifiable {
    let id = UUID()
    let day: Int
    let stops: [MapStop]
    let color: Color

    var coordinates: [CLLocationCoordinate2D] { stops.map(\.coordinate) }
}

struct RouteMapView: View {
    let route: [[RouteStop]]
    let places: [TripPlace]
    @State private var position: MapCameraPosition = .automatic

    private var dayRoutes: [DayMapRoute] {
        let colors: [Color] = [.orange, .green, .blue, .purple, .brown]
        let byId = Dictionary(uniqueKeysWithValues: places.map { ($0.id, $0) })
        return route.enumerated().map { dayIndex, day in
            DayMapRoute(
                day: dayIndex + 1,
                stops: day.enumerated().compactMap { stopIndex, stop in
                    guard let place = byId[stop.id] else { return nil }
                    return MapStop(id: stop.id, name: place.name, coordinate: place.coordinate, index: stopIndex + 1)
                },
                color: colors[dayIndex % colors.count]
            )
        }
    }

    private var region: MKCoordinateRegion {
        let coordinates = dayRoutes.flatMap(\.coordinates)
        guard !coordinates.isEmpty else {
            return MKCoordinateRegion(center: CLLocationCoordinate2D(latitude: 34.25, longitude: 108.94), span: MKCoordinateSpan(latitudeDelta: 0.2, longitudeDelta: 0.2))
        }
        let lats = coordinates.map(\.latitude)
        let lngs = coordinates.map(\.longitude)
        let minLat = lats.min()!, maxLat = lats.max()!
        let minLng = lngs.min()!, maxLng = lngs.max()!
        let center = CLLocationCoordinate2D(latitude: (minLat + maxLat) / 2, longitude: (minLng + maxLng) / 2)
        let span = MKCoordinateSpan(
            latitudeDelta: max(0.04, (maxLat - minLat) * 1.45),
            longitudeDelta: max(0.04, (maxLng - minLng) * 1.45)
        )
        return MKCoordinateRegion(center: center, span: span)
    }

    var body: some View {
        Map(position: $position) {
            ForEach(dayRoutes) { day in
                if day.coordinates.count > 1 {
                    MapPolyline(coordinates: day.coordinates)
                        .stroke(day.color, lineWidth: 4)
                }
                ForEach(day.stops) { stop in
                    Annotation(stop.name, coordinate: stop.coordinate) {
                        ZStack {
                            Circle()
                                .fill(day.color)
                                .frame(width: 28, height: 28)
                                .shadow(radius: 3)
                            Text("\(stop.index)")
                                .font(.caption.bold())
                                .foregroundStyle(.white)
                        }
                    }
                }
            }
        }
        .frame(height: 280)
        .clipShape(RoundedRectangle(cornerRadius: 16))
        .onAppear { position = .region(region) }
    }
}
