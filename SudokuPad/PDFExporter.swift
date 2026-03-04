//
//  PDFExporter.swift
//  SudokuPad
//
//  PDF 导出器
//

import UIKit
import PDFKit

class PDFExporter {

    func exportPDF(puzzles: [SudokuPuzzle], type: PDFExportType, size: Int) async -> Bool {
        let title = type == .puzzle ? "数独题目" : "数独答案"
        let pdfData = generatePDF(puzzles: puzzles, type: type, title: title, size: size)

        return await savePDFToFiles(pdfData: pdfData, filename: "\(title)_\(size)x\(size)")
    }

    private func generatePDF(puzzles: [SudokuPuzzle], type: PDFExportType, title: String, size: Int) -> Data {
        let pdfMetaData = [
            kCGPDFContextCreator: "SudokuPad",
            kCGPDFContextTitle: title,
            kCGPDFContextAuthor: "SudokuPad"
        ]

        let format = UIGraphicsPDFRendererFormat()
        format.documentInfo = pdfMetaData as [String: Any]

        let pageWidth: CGFloat = 595.2  // A4 width in points
        let pageHeight: CGFloat = 841.8 // A4 height in points
        let pageRect = CGRect(x: 0, y: 0, width: pageWidth, height: pageHeight)

        let renderer = UIGraphicsPDFRenderer(bounds: pageRect, format: format)

        let data = renderer.pdfData { context in
            var currentY: CGFloat = 60

            for (index, puzzle) in puzzles.enumerated() {
                // 每2个谜题换页
                if index > 0 && index % 2 == 0 {
                    context.beginPage()
                    currentY = 60
                }

                // 绘制标题
                currentY = drawTitle(context: context, y: currentY, text: "\(title) - \(puzzle.size)x\(puzzle.size)")

                // 绘制谜题
                currentY = drawPuzzle(context: context, y: currentY, puzzle: puzzle, type: type, size: size)

                currentY += 40
            }
        }

        return data
    }

    private func drawTitle(context: UIGraphicsPDFRendererContext, y: CGFloat, text: String) -> CGFloat {
        let titleRect = CGRect(x: 50, y: y, width: 495, height: 40)

        let titleAttributes: [NSAttributedString.Key: Any] = [
            .font: UIFont.boldSystemFont(ofSize: 24),
            .foregroundColor: UIColor.darkGray
        ]

        let attributedString = NSAttributedString(string: text, attributes: titleAttributes)
        attributedString.draw(in: titleRect)

        return y + 50
    }

    private func drawPuzzle(context: UIGraphicsPDFRendererContext, y: CGFloat, puzzle: SudokuPuzzle, type: PDFExportType, size: Int) -> CGFloat {
        let startX: CGFloat = 50
        let startY = y
        let cellSize: CGFloat = min(45, 250 / CGFloat(size))
        let gridWidth = CGFloat(size) * cellSize
        let gridHeight = CGFloat(size) * cellSize

        // 绘制谜题标题
        let puzzleTitle = type == .puzzle ? "数独题目 \(puzzle.number)" : "数独答案 \(puzzle.number)"
        let infoText = "尺寸: \(puzzle.size)x\(puzzle.size)" + (type == .puzzle ? " | 难度: \(puzzle.difficulty)" : " | 已填写答案")

        let titleAttributes: [NSAttributedString.Key: Any] = [
            .font: UIFont.boldSystemFont(ofSize: 16),
            .foregroundColor: UIColor.systemBlue
        ]

        let infoAttributes: [NSAttributedString.Key: Any] = [
            .font: UIFont.systemFont(ofSize: 12),
            .foregroundColor: UIColor.gray
        ]

        var currentY = startY
        NSAttributedString(string: puzzleTitle, attributes: titleAttributes).draw(at: CGPoint(x: startX, y: currentY))
        currentY += 22
        NSAttributedString(string: infoText, attributes: infoAttributes).draw(at: CGPoint(x: startX, y: currentY))
        currentY += 25

        let regionSize = calculateRegionSize(size: size)

        // 绘制网格
        for i in 0..<size {
            for j in 0..<size {
                let rect = CGRect(
                    x: startX + CGFloat(j) * cellSize,
                    y: currentY + CGFloat(i) * cellSize,
                    width: cellSize,
                    height: cellSize
                )

                // 背景
                UIColor.white.setFill()
                UIRectFill(rect)

                // 边框
                let borderWidth: CGFloat = 0.5
                let borderColor = UIColor.systemGray4
                borderColor.setStroke()
                UIRectFrame(rect)

                // 粗边框（区域边界）
                if (j + 1) % regionSize.width == 0 && j < size - 1 {
                    let path = UIBezierPath()
                    path.move(to: CGPoint(x: rect.maxX, y: rect.minY))
                    path.addLine(to: CGPoint(x: rect.maxX, y: rect.maxY))
                    path.lineWidth = 2
                    UIColor.systemBlue.setStroke()
                    path.stroke()
                }

                if (i + 1) % regionSize.height == 0 && i < size - 1 {
                    let path = UIBezierPath()
                    path.move(to: CGPoint(x: rect.minX, y: rect.maxY))
                    path.addLine(to: CGPoint(x: rect.maxX, y: rect.maxY))
                    path.lineWidth = 2
                    UIColor.systemBlue.setStroke()
                    path.stroke()
                }

                // 绘制数字
                let puzzleValue = puzzle.puzzle[i][j]
                let solutionValue = puzzle.solution[i][j]

                var displayValue: String?
                var textColor = UIColor.label

                if puzzleValue != 0 {
                    displayValue = "\(puzzleValue)"
                    textColor = .systemBlue
                } else if type == .solution && solutionValue != 0 {
                    displayValue = "\(solutionValue)"
                    textColor = .systemOrange
                }

                if let value = displayValue {
                    let fontSize: CGFloat = max(10, 16 - CGFloat(size - 5))
                    let attributes: [NSAttributedString.Key: Any] = [
                        .font: UIFont.boldSystemFont(ofSize: fontSize),
                        .foregroundColor: textColor
                    ]

                    let textRect = CGRect(
                        x: rect.origin.x + 2,
                        y: rect.origin.y + (cellSize - fontSize) / 2 - 2,
                        width: cellSize - 4,
                        height: fontSize + 4
                    )

                    NSAttributedString(string: value, attributes: attributes).draw(in: textRect)
                }
            }
        }

        // 外边框
        let gridRect = CGRect(x: startX, y: currentY, width: gridWidth, height: gridHeight)
        let borderPath = UIBezierPath(rect: gridRect)
        borderPath.lineWidth = 2
        UIColor.systemGray4.setStroke()
        borderPath.stroke()

        return currentY + gridHeight + 10
    }

    private func calculateRegionSize(size: Int) -> (width: Int, height: Int) {
        switch size {
        case 3: return (3, 3)
        case 4: return (2, 2)
        case 5: return (2, 2)
        case 6: return (3, 2)
        case 7: return (3, 2)
        case 8: return (4, 2)
        case 9: return (3, 3)
        case 10: return (5, 2)
        default:
            let s = Int(ceil(sqrt(Double(size))))
            return (s, s)
        }
    }

    private func savePDFToFiles(pdfData: Data, filename: String) async -> Bool {
        await withCheckedContinuation { continuation in
            do {
                let timestamp = DateFormatter().string(from: Date()).replacingOccurrences(of: "/", with: "-").replacingOccurrences(of: " ", with: "_").replacingOccurrences(of: ":", with: "-")
                let fullFilename = "\(filename)_\(timestamp).pdf"

                if let documentsDir = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first {
                    let fileURL = documentsDir.appendingPathComponent(fullFilename)
                    try pdfData.write(to: fileURL)
                    continuation.resume(returning: true)
                } else {
                    continuation.resume(returning: false)
                }
            } catch {
                print("Error saving PDF: \(error)")
                continuation.resume(returning: false)
            }
        }
    }
}
