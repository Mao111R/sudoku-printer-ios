//
//  ContentView.swift
//  SudokuPad
//
//  主界面视图
//

import SwiftUI

struct ContentView: View {
    @StateObject private var viewModel = SudokuViewModel()

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                // 控制面板
                ControlPanel(
                    selectedSize: $viewModel.selectedSize,
                    selectedDifficulty: $viewModel.selectedDifficulty,
                    puzzleCount: $viewModel.puzzleCount,
                    onGenerate: { viewModel.generatePuzzles() },
                    onExportPuzzles: { viewModel.exportPDF(type: .puzzle) },
                    onExportSolutions: { viewModel.exportPDF(type: .solution) }
                )
                .padding()
                .background(Color(uiColor: .systemBackground))
                .shadow(color: .black.opacity(0.05), radius: 5, y: 2)

                Divider()

                // 数独显示区域
                if viewModel.puzzles.isEmpty {
                    emptyStateView
                } else {
                    ScrollView {
                        LazyVStack(spacing: 30) {
                            ForEach(viewModel.puzzles) { puzzle in
                                SudokuPuzzleView(
                                    puzzle: puzzle,
                                    showSolution: viewModel.showSolution,
                                    userInputs: Binding(
                                        get: { viewModel.userInputs[puzzle.id] ?? [:] },
                                        set: { viewModel.userInputs[puzzle.id] = $0 }
                                    ),
                                    onValidationComplete: { isValid in
                                        viewModel.setValidation(id: puzzle.id, isValid: isValid)
                                    }
                                )
                            }
                        }
                        .padding()
                    }
                }

                // 底部操作栏
                if !viewModel.puzzles.isEmpty {
                    bottomBar
                }
            }
            .navigationTitle("数独生成工具")
            .navigationBarTitleDisplayMode(.large)
        }
    }

    private var emptyStateView: some View {
        VStack(spacing: 20) {
            Image(systemName: "grid.circle")
                .font(.system(size: 80))
                .foregroundColor(.blue.opacity(0.3))
            Text("点击上方「生成新题目」开始")
                .font(.title3)
                .foregroundColor(.secondary)
            Text("支持 3x3 到 10x10 网格")
                .font(.caption)
                .foregroundColor(.secondary)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private var bottomBar: some View {
        HStack {
            Button(action: { viewModel.toggleSolution() }) {
                HStack {
                    Image(systemName: viewModel.showSolution ? "eye.slash.fill" : "eye.fill")
                    Text(viewModel.showSolution ? "隐藏答案" : "显示答案")
                }
                .font(.headline)
                .foregroundColor(.white)
                .padding(.horizontal, 20)
                .padding(.vertical, 12)
                .background(viewModel.showSolution ? Color.orange : Color.blue)
                .cornerRadius(10)
            }

            Spacer()

            Text("提示: 数独可能有多种解法")
                .font(.caption)
                .foregroundColor(.secondary)
        }
        .padding()
        .background(Color(uiColor: .systemBackground))
        .shadow(color: .black.opacity(0.05), radius: 5, y: -2)
    }
}

// 控制面板
struct ControlPanel: View {
    @Binding var selectedSize: GridSize
    @Binding var selectedDifficulty: Difficulty
    @Binding var puzzleCount: Int
    let onGenerate: () -> Void
    let onExportPuzzles: () -> Void
    let onExportSolutions: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 15) {
            // 第一行：网格尺寸和难度
            HStack(spacing: 20) {
                Picker("网格尺寸", selection: $selectedSize) {
                    ForEach(GridSize.allCases, id: \.self) { size in
                        Text(size.displayName).tag(size)
                    }
                }
                .pickerStyle(.segmented)

                Picker("难度", selection: $selectedDifficulty) {
                    ForEach(Difficulty.allCases, id: \.self) { difficulty in
                        Text(difficulty.rawValue).tag(difficulty)
                    }
                }
                .pickerStyle(.segmented)
            }

            // 第二行：数量和操作按钮
            HStack(spacing: 15) {
                HStack(spacing: 8) {
                    Text("生成数量:")
                        .font(.subheadline)
                        .foregroundColor(.secondary)
                    Picker("\(puzzleCount)道", selection: $puzzleCount) {
                        ForEach([1, 2, 3, 4, 5, 10, 20, 50], id: \.self) { count in
                            Text("\(count)道").tag(count)
                        }
                    }
                    .pickerStyle(.menu)
                }

                Spacer()

                Button(action: onGenerate) {
                    Label("生成新题目", systemImage: "arrow.clockwise")
                        .font(.subheadline)
                        .foregroundColor(.white)
                        .padding(.horizontal, 16)
                        .padding(.vertical, 10)
                        .background(Color.blue)
                        .cornerRadius(8)
                }

                Button(action: onExportPuzzles) {
                    Label("导出题目", systemImage: "doc.text")
                        .font(.subheadline)
                        .foregroundColor(.white)
                        .padding(.horizontal, 16)
                        .padding(.vertical, 10)
                        .background(Color.green)
                        .cornerRadius(8)
                }

                Button(action: onExportSolutions) {
                    Label("导出答案", systemImage: "doc.text.fill")
                        .font(.subheadline)
                        .foregroundColor(.white)
                        .padding(.horizontal, 16)
                        .padding(.vertical, 10)
                        .background(Color.orange)
                        .cornerRadius(8)
                }
            }
        }
    }
}

#Preview {
    ContentView()
}
