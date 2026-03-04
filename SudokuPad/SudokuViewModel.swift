//
//  SudokuViewModel.swift
//  SudokuPad
//
//  视图模型
//

import Foundation
import SwiftUI

class SudokuViewModel: ObservableObject {
    @Published var puzzles: [SudokuPuzzle] = []
    @Published var selectedSize: GridSize = .five
    @Published var selectedDifficulty: Difficulty = .medium
    @Published var puzzleCount: Int = 5
    @Published var showSolution = false
    @Published var userInputs: [UUID: [String: Int]] = [:]
    @Published var validationStates: [UUID: Bool] = [:]

    private let generator = SudokuGenerator()

    func generatePuzzles() {
        generator.setSize(selectedSize.rawValue)
        puzzles = generator.generatePuzzles(
            count: puzzleCount,
            size: selectedSize.rawValue,
            difficulty: selectedDifficulty
        )
        userInputs.removeAll()
        validationStates.removeAll()
        showSolution = false
    }

    func toggleSolution() {
        showSolution.toggle()
    }

    func setUserInput(puzzleId: UUID, row: Int, col: Int, value: Int?) {
        if userInputs[puzzleId] == nil {
            userInputs[puzzleId] = [:]
        }
        userInputs[puzzleId]?["\(row),\(col)"] = value
    }

    func setValidation(id: UUID, isValid: Bool) {
        validationStates[id] = isValid
    }

    // 导出 PDF
    func exportPDF(type: PDFExportType) {
        Task { @MainActor in
            let exporter = PDFExporter()
            let success = await exporter.exportPDF(
                puzzles: puzzles,
                type: type,
                size: selectedSize.rawValue
            )

            if success {
                // 显示成功提示
                let alert = UIAlertController(
                    title: "导出成功",
                    message: type == .puzzle ? "数独题目 PDF 已保存到文件应用" : "数独答案 PDF 已保存到文件应用",
                    preferredStyle: .alert
                )
                alert.addAction(UIAlertAction(title: "确定", style: .default))

                if let windowScene = UIApplication.shared.connectedScenes.first as? UIWindowScene,
                   let rootViewController = windowScene.windows.first?.rootViewController {
                    rootViewController.present(alert, animated: true)
                }
            }
        }
    }
}

enum PDFExportType {
    case puzzle
    case solution
}
