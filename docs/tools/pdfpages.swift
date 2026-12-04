// Rendert PDF-Seiten als Übersichtsbild: swift pdfpages.swift in.pdf out.png [seiten-pro-zeile] [von] [bis]
import AppKit
import PDFKit
let a = CommandLine.arguments
guard let doc = PDFDocument(url: URL(fileURLWithPath: a[1])) else { print("kein PDF"); exit(1) }
let cols = a.count > 3 ? Int(a[3])! : 4
let from = a.count > 4 ? Int(a[4])! - 1 : 0
let to = a.count > 5 ? min(Int(a[5])!, doc.pageCount) : doc.pageCount
let w: CGFloat = a.count > 6 ? CGFloat(Double(a[6])!) : 560
let first = doc.page(at: 0)!.bounds(for: .mediaBox)
let h = w * first.height / first.width
let n = to - from
let rows = (n + cols - 1) / cols
let gap: CGFloat = 16
let size = NSSize(width: CGFloat(cols) * (w + gap) + gap, height: CGFloat(rows) * (h + gap) + gap)
let img = NSImage(size: size)
img.lockFocus()
NSColor(white: 0.55, alpha: 1).setFill(); NSRect(origin: .zero, size: size).fill()
for i in 0..<n {
  let p = doc.page(at: from + i)!
  let col = i % cols, row = i / cols
  let r = NSRect(x: gap + CGFloat(col) * (w + gap), y: size.height - CGFloat(row + 1) * (h + gap), width: w, height: h)
  NSColor.white.setFill(); r.fill()
  let t = p.thumbnail(of: NSSize(width: w * 2, height: h * 2), for: .mediaBox)
  t.draw(in: r)
  let s = NSAttributedString(string: "\(from + i + 1)", attributes: [.font: NSFont.boldSystemFont(ofSize: 18), .foregroundColor: NSColor.red])
  s.draw(at: NSPoint(x: r.minX + 6, y: r.minY + 6))
}
img.unlockFocus()
let rep = NSBitmapImageRep(data: img.tiffRepresentation!)!
try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: a[2]))
print("Seiten: \(doc.pageCount)")
