import SwiftUI

struct ContentView: View {
    @StateObject private var model = RouteViewModel()

    private func clock(_ minutes: Int) -> String {
        String(format: "%02d:%02d", (minutes / 60) % 24, minutes % 60)
    }

    var body: some View {
        NavigationStack {
            Form {
                Section("目的地与偏好") {
                    Picker("城市", selection: $model.city) {
                        Text("西安").tag("西安")
                        Text("成都").tag("成都")
                    }
                    .pickerStyle(.segmented)
                    Stepper("旅行天数：\(model.days) 天", value: $model.days, in: 1...5)
                    Picker("旅行节奏", selection: $model.pace) {
                        Text("松弛").tag("relaxed")
                        Text("适中").tag("balanced")
                        Text("充实").tag("full")
                    }
                    Picker("主题偏好", selection: $model.theme) {
                        Text("兼顾体验").tag("mixed")
                        Text("美食为主").tag("food")
                        Text("经典景点").tag("classic")
                    }
                    Picker("市内交通", selection: $model.transport) {
                        Text("步行＋公共交通").tag("walk")
                        Text("打车优先").tag("taxi")
                    }
                    TextField("每天开始时间", text: $model.start)
                        .textInputAutocapitalization(.never)
                        .keyboardType(.numbersAndPunctuation)
                }

                Section("路线生成") {
                    Button {
                        Task { await model.generateAgent() }
                    } label: {
                        Label("AI Agent 生成优质路线", systemImage: "sparkles")
                            .frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(.orange)
                    .disabled(model.isLoading)

                    Button("使用规则生成") {
                        model.generateRule()
                    }
                    .frame(maxWidth: .infinity)

                    if model.isLoading {
                        ProgressView("DeepSeek 正在分析地点与偏好…")
                    }
                    if let error = model.errorMessage {
                        Text(error)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                    if !model.summary.isEmpty {
                        Text(model.summary)
                            .font(.callout)
                            .foregroundStyle(.secondary)
                    }
                    if !model.tips.isEmpty {
                        Text(model.tips)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                }

                if !model.route.isEmpty {
                    Section("地图路线") {
                        RouteMapView(route: model.route, places: model.places)
                            .listRowInsets(EdgeInsets(top: 8, leading: 8, bottom: 8, trailing: 8))
                    }

                    ForEach(Array(model.route.enumerated()), id: \.offset) { dayIndex, day in
                        Section(model.dayThemes.indices.contains(dayIndex) ? "Day \(dayIndex + 1) · \(model.dayThemes[dayIndex])" : "Day \(dayIndex + 1)") {
                            ForEach(day) { stop in
                                if let place = model.places.first(where: { $0.id == stop.id }) {
                                    HStack(alignment: .top) {
                                        Text(clock(stop.start))
                                            .font(.subheadline.monospacedDigit().bold())
                                            .frame(width: 54, alignment: .leading)
                                        VStack(alignment: .leading, spacing: 4) {
                                            Text(place.name)
                                                .font(.headline)
                                            Text("\(place.area) · 停留约 \(place.duration) 分钟\(stop.transit > 0 ? " · 路上约 \(stop.transit) 分钟" : "")")
                                                .font(.caption)
                                                .foregroundStyle(.secondary)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                Section("候选地点") {
                    ForEach($model.places) { $place in
                        Toggle(isOn: $place.saved) {
                            VStack(alignment: .leading, spacing: 3) {
                                Text(place.name)
                                Text("\(place.area) · \(place.type) · \(place.why)")
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                        }
                    }
                }
            }
            .navigationTitle("途序 Tripwise")
        }
    }
}

#Preview {
    ContentView()
}
