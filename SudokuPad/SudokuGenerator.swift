//
//  SudokuGenerator.swift
//  SudokuPad
//
//  数独生成器 - 支持 3x3 到 10x10 网格
//

import Foundation

struct SudokuPuzzle: Identifiable, Codable {
    let id = UUID()
    let puzzle: [[Int]]
    let solution: [[Int]]
    let number: Int
    let size: Int
    let difficulty: String
}

enum Difficulty: String, CaseIterable {
    case easy = "简单"
    case medium = "中等"
    case hard = "困难"
}

enum GridSize: Int, CaseIterable {
    case three = 3
    case four = 4
    case five = 5
    case six = 6
    case seven = 7
    case eight = 8
    case nine = 9
    case ten = 10

    var displayName: String {
        return "\(rawValue) x \(rawValue)"
    }
}

class SudokuGenerator: ObservableObject {
    var size: Int = 5

    func setSize(_ newSize: Int) {
        size = newSize
    }

    // 生成完整的数独解
    func generateSolution() -> [[Int]] {
        var grid = Array(repeating: Array(repeating: 0, count: size), count: size)
        _ = fillGrid(&grid)
        return grid
    }

    private func fillGrid(_ grid: inout [[Int]]) -> Bool {
        guard let emptySpot = findEmpty(grid) else { return true }

        let (row, col) = emptySpot
        let numbers = shuffleArray(Array(1...size))

        for num in numbers {
            if isValid(grid, row: row, col: col, num: num) {
                grid[row][col] = num
                if fillGrid(&grid) { return true }
                grid[row][col] = 0
            }
        }
        return false
    }

    private func findEmpty(_ grid: [[Int]]) -> (Int, Int)? {
        for i in 0..<size {
            for j in 0..<size {
                if grid[i][j] == 0 { return (i, j) }
            }
        }
        return nil
    }

    func isValid(_ grid: [[Int]], row: Int, col: Int, num: Int) -> Bool {
        // 检查行
        for j in 0..<size {
            if grid[row][j] == num { return false }
        }

        // 检查列
        for i in 0..<size {
            if grid[i][col] == num { return false }
        }

        // 对于小尺寸网格，跳过区域检查
        if size <= 3 { return true }

        // 检查区域
        let regionSize = calculateRegionSize()
        let regionRow = row / regionSize.height
        let regionCol = col / regionSize.width

        for i in 0..<regionSize.height {
            for j in 0..<regionSize.width {
                let r = regionRow * regionSize.height + i
                let c = regionCol * regionSize.width + j
                if r < size && c < size && grid[r][c] == num { return false }
            }
        }

        return true
    }

    func calculateRegionSize() -> (width: Int, height: Int) {
        switch size {
        case 3: return (width: 3, height: 3)
        case 4: return (width: 2, height: 2)
        case 5: return (width: 2, height: 2)
        case 6: return (width: 3, height: 2)
        case 7: return (width: 3, height: 2)
        case 8: return (width: 4, height: 2)
        case 9: return (width: 3, height: 3)
        case 10: return (width: 5, height: 2)
        default:
            let s = Int(ceil(sqrt(Double(size))))
            return (width: s, height: s)
        }
    }

    // 挖洞生成题目
    func createPuzzle(from solution: [[Int]], difficulty: Difficulty) -> [[Int]] {
        var puzzle = solution

        let totalCells = size * size

        // 根据难度计算要移除的数字数量
        var difficultyMultiplier: Double
        if size <= 4 {
            switch difficulty {
            case .easy: difficultyMultiplier = 0.2
            case .medium: difficultyMultiplier = 0.35
            case .hard: difficultyMultiplier = 0.5
            }
        } else {
            switch difficulty {
            case .easy: difficultyMultiplier = 0.3
            case .medium: difficultyMultiplier = 0.5
            case .hard: difficultyMultiplier = 0.65
            }
        }

        let removeCount = Int(Double(totalCells) * difficultyMultiplier)

        // 生成所有位置并打乱
        var positions: [(Int, Int)] = []
        for i in 0..<size {
            for j in 0..<size {
                positions.append((i, j))
            }
        }
        positions.shuffle()

        // 移除数字
        var removed = 0
        for (row, col) in positions {
            if removed >= removeCount { break }
            if puzzle[row][col] != 0 {
                puzzle[row][col] = 0
                removed += 1
            }
        }

        return puzzle
    }

    private func shuffleArray(_ array: [Int]) -> [Int] {
        var arr = array
        for i in stride(from: arr.count - 1, through: 1, by: -1) {
            let j = Int.random(in: 0...i)
            arr.swapAt(i, j)
        }
        return arr
    }

    // 生成多个数独
    func generatePuzzles(count: Int, size: Int, difficulty: Difficulty) -> [SudokuPuzzle] {
        self.size = size
        var puzzles: [SudokuPuzzle] = []

        for i in 0..<count {
            let solution = generateSolution()
            let puzzle = createPuzzle(from: solution, difficulty: difficulty)
            puzzles.append(SudokuPuzzle(
                puzzle: puzzle,
                solution: solution,
                number: i + 1,
                size: size,
                difficulty: difficulty.rawValue
            ))
        }

        return puzzles
    }
}
