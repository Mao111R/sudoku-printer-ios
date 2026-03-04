//
//  SudokuPuzzleView.swift
//  SudokuPad
//
//  单个数独题目视图
//

import SwiftUI

struct SudokuPuzzleView: View {
    let puzzle: SudokuPuzzle
    let showSolution: Bool
    @Binding var userInputs: [String: Int]
    let onValidationComplete: (Bool) -> Void

    @State private var cellStates: [String: CellState] = [:]
    @FocusState private var focusedCell: String?

    enum CellState {
        case normal
        case correct
        case incorrect
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            // 标题和信息
            VStack(alignment: .leading, spacing: 4) {
                Text("数独题目 \(puzzle.number)")
                    .font(.headline)
                    .foregroundColor(.blue)

                Text("尺寸: \(puzzle.size)x\(puzzle.size) | 难度: \(puzzle.difficulty)")
                    .font(.caption)
                    .foregroundColor(.secondary)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.horizontal)

            // 数独网格
            SudokuGridView(
                puzzle: puzzle,
                showSolution: showSolution,
                userInputs: $userInputs,
                cellStates: $cellStates,
                focusedCell: _focusedCell,
                onFocusChanged: { validatePuzzle() }
            )
        }
        .padding()
        .background(Color(uiColor: .secondarySystemBackground))
        .cornerRadius(12)
        .shadow(color: .black.opacity(0.05), radius: 5, y: 2)
    }

    private func validatePuzzle() {
        // 检查是否所有格子都已填写
        let size = puzzle.size
        var allFilled = true

        for i in 0..<size {
            for j in 0..<size {
                let key = "\(i),\(j)"
                if puzzle.puzzle[i][j] == 0 && userInputs[key] == nil {
                    allFilled = false
                    break
                }
            }
            if !allFilled { break }
        }

        guard allFilled else { return }

        // 验证答案
        let isValid = checkSolution()
        onValidationComplete(isValid)

        // 更新单元格状态
        updateCellStates(isValid: isValid)
    }

    private func checkSolution() -> Bool {
        let size = puzzle.size

        // 构建完整网格
        var fullGrid = puzzle.puzzle
        for i in 0..<size {
            for j in 0..<size {
                let key = "\(i),\(j)"
                if fullGrid[i][j] == 0, let value = userInputs[key] {
                    fullGrid[i][j] = value
                }
            }
        }

        // 验证行
        for i in 0..<size {
            if !isValidSet(fullGrid[i], size: size) { return false }
        }

        // 验证列
        for j in 0..<size {
            let column = (0..<size).map { fullGrid[$0][j] }
            if !isValidSet(column, size: size) { return false }
        }

        // 小尺寸不需要验证区域
        if size <= 3 { return true }

        // 验证区域
        let generator = SudokuGenerator()
        generator.setSize(size)
        let regionSize = generator.calculateRegionSize()

        let regionRows = Int(ceil(Double(size) / Double(regionSize.height)))
        let regionCols = Int(ceil(Double(size) / Double(regionSize.width)))

        for rr in 0..<regionRows {
            for rc in 0..<regionCols {
                var region: [Int] = []
                for i in 0..<regionSize.height {
                    for j in 0..<regionSize.width {
                        let r = rr * regionSize.height + i
                        let c = rc * regionSize.width + j
                        if r < size && c < size {
                            region.append(fullGrid[r][c])
                        }
                    }
                }
                if !isValidSet(region, size: size) { return false }
            }
        }

        return true
    }

    private func isValidSet(_ set: [Int], size: Int) -> Bool {
        var seen = Set<Int>()
        for num in set {
            if num < 1 || num > size { return false }
            if seen.contains(num) { return false }
            seen.insert(num)
        }
        return seen.count == size
    }

    private func updateCellStates(isValid: Bool) {
        let size = puzzle.size
        var newStates: [String: CellState] = [:]

        for i in 0..<size {
            for j in 0..<size {
                let key = "\(i),\(j)"
                if puzzle.puzzle[i][j] == 0 {
                    let userValue = userInputs[key]
                    let correctValue = puzzle.solution[i][j]
                    newStates[key] = (userValue == correctValue) ? .correct : .incorrect
                }
            }
        }

        cellStates = newStates
    }
}

// 数独网格视图
struct SudokuGridView: View {
    let puzzle: SudokuPuzzle
    let showSolution: Bool
    @Binding var userInputs: [String: Int]
    @Binding var cellStates: [String: CellState]
    @FocusState var focusedCell: String?
    let onFocusChanged: () -> Void

    var body: some View {
        let regionSize = calculateRegionSize()

        Grid(alignment: .center, spacing: 1) {
            ForEach(0..<puzzle.size, id: \.self) { i in
                GridRow {
                    ForEach(0..<puzzle.size, id: \.self) { j in
                        CellView(
                            row: i,
                            col: j,
                            puzzle: puzzle,
                            showSolution: showSolution,
                            inputValue: Binding(
                                get: { userInputs["\(i),\(j)"] },
                                set: { userInputs["\(i),\(j)"] = $0; onFocusChanged() }
                            ),
                            cellState: cellStates["\(i),\(j)"] ?? .normal,
                            isFocused: focusedCell == "\(i),\(j)",
                            regionSize: regionSize,
                            onTap: { focusedCell = "\(i),\(j)" }
                        )
                    }
                }
            }
        }
        .padding(4)
        .background(Color(uiColor: .systemGray4))
        .cornerRadius(8)
    }

    private func calculateRegionSize() -> (width: Int, height: Int) {
        switch puzzle.size {
        case 3: return (3, 3)
        case 4: return (2, 2)
        case 5: return (2, 2)
        case 6: return (3, 2)
        case 7: return (3, 2)
        case 8: return (4, 2)
        case 9: return (3, 3)
        case 10: return (5, 2)
        default:
            let s = Int(ceil(sqrt(Double(puzzle.size))))
            return (s, s)
        }
    }
}

// 单个单元格视图
struct CellView: View {
    let row: Int
    let col: Int
    let puzzle: SudokuPuzzle
    let showSolution: Bool
    @Binding var inputValue: Int?
    let cellState: CellState
    let isFocused: Bool
    let regionSize: (width: Int, height: Int)
    let onTap: () -> Void

    var body: some View {
        ZStack {
            let cellValue = puzzle.puzzle[row][col]
            let solutionValue = puzzle.solution[row][col]

            // 背景色
            backgroundColor
                .contentShape(Rectangle())

            // 边框
            borderOverlay

            // 内容
            if cellValue != 0 {
                Text("\(cellValue)")
                    .font(.system(size: fontSize, weight: .bold))
                    .foregroundColor(.blue)
            } else if showSolution {
                Text("\(solutionValue)")
                    .font(.system(size: fontSize, weight: .bold))
                    .foregroundColor(.orange)
            } else if let input = inputValue {
                Text("\(input)")
                    .font(.system(size: fontSize, weight: .medium))
                    .foregroundColor(foregroundColor)
            } else {
                // 空格子，可编辑
                TextField("", value: $inputValue, format: .number)
                    .font(.system(size: fontSize, weight: .medium))
                    .foregroundColor(foregroundColor)
                    .multilineTextAlignment(.center)
                    .focused(isFocused ? $focused : .constant(false))
                    .keyboardType(.numberPad)
                    .toolbar {
                        ToolbarItemGroup(placement: .keyboard) {
                            Button("完成") { onTap() }
                            Spacer()
                            Button("清除") { inputValue = nil }
                        }
                    }
                    .onChange(of: inputValue) { _, _ in
                        // 验证输入范围
                        if let value = inputValue, (value < 1 || value > puzzle.size) {
                            inputValue = nil
                        }
                    }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .aspectRatio(1, contentMode: .fit)
        .onTapGesture {
            if cellValue == 0 && !showSolution {
                onTap()
            }
        }
    }

    @FocusState private var focused: Bool

    private var backgroundColor: Color {
        if puzzle.puzzle[row][col] != 0 {
            return Color.white
        }
        switch cellState {
        case .correct:
            return Color.green.opacity(0.2)
        case .incorrect:
            return Color.red.opacity(0.2)
        case .normal:
            return Color.white.opacity(0.9)
        }
    }

    private var foregroundColor: Color {
        switch cellState {
        case .correct: return .green
        case .incorrect: return .red
        case .normal: return .primary
        }
    }

    private var borderOverlay: some View {
        GeometryReader { geometry in
            let width = geometry.size.width
            let height = geometry.size.height

            ZStack {
                // 右边框
                if (col + 1) % regionSize.width == 0 && col < puzzle.size - 1 {
                    Rectangle()
                        .fill(Color.blue.opacity(0.5))
                        .frame(width: 2, height: height)
                        .offset(x: width/2 - 1)
                }

                // 下边框
                if (row + 1) % regionSize.height == 0 && row < puzzle.size - 1 {
                    Rectangle()
                        .fill(Color.blue.opacity(0.5))
                        .frame(width: width, height: 2)
                        .offset(y: height/2 - 1)
                }
            }
        }
    }

    private var fontSize: CGFloat {
        switch puzzle.size {
        case 3...5: return 20
        case 6...7: return 16
        case 8...9: return 14
        case 10: return 12
        default: return 16
        }
    }
}
