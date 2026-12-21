// rxiv.typ: how rxiv typesets a paper with Typst (tools/typeset.mjs writes the rest of main.typ after this).
// New Computer Modern for text and math, A4, justified with hyphenation, figures floated, footnotes at the foot.

#let rx-image(path) = image(path, width: 100%)

// a formula mitex could not set: its TeX, in a box, so nothing is lost and the miss is visible
#let rx-tex(tex, display) = {
  let b = box(fill: luma(240), inset: (x: 2pt, y: 1pt), outset: (y: 2pt), radius: 2pt, text(font: "DejaVu Sans Mono", size: 0.8em, tex))
  if display { align(center, block(b)) } else { b }
}

// a booktabs table: rules above, under the header and below; nothing between rows
#let rx-table(ncol, aligns, header, rows) = {
  set text(size: 0.9em)
  set par(justify: false)
  table(
    columns: ncol, align: aligns, stroke: none, inset: (x: 5pt, y: 3.5pt),
    table.hline(stroke: 0.8pt),
    ..if header.len() > 0 { (table.header(..header), table.hline(stroke: 0.5pt)) } else { () },
    ..rows,
    table.hline(stroke: 0.8pt),
  )
}

// the bibliography: the reader's own formatting, kept; hanging indent
#let rx-bib(labelled, ..items) = {
  set text(size: 0.88em)
  set par(justify: false, hanging-indent: if labelled { 0pt } else { 1.2em })
  for it in items.pos() { block(spacing: 0.7em, it) }
}

#let rx-paper(title: [], plain-title: "", kicker: "", authors: (), note: none, provenance: "", date: none, body) = {
  set document(title: plain-title, author: authors.map(a => a.at(0)), date: date)
  set page(paper: "a4", margin: (x: 24mm, top: 24mm, bottom: 26mm),
    footer: context {
      set text(size: 7.5pt, fill: luma(90))
      grid(columns: (1fr, auto), plain-title + " · rxiv.mino.mobi", counter(page).display("1 / 1", both: true))
    })
  set text(font: "New Computer Modern", size: 10.5pt, lang: "en", hyphenate: true)
  show math.equation: set text(font: "New Computer Modern Math")
  show raw: set text(font: "DejaVu Sans Mono", size: 0.85em)
  set par(justify: true, leading: 0.58em, spacing: 0.9em, first-line-indent: 0pt)
  set heading(numbering: none)
  show heading.where(level: 1): it => block(above: 1.6em, below: 0.8em, text(size: 1.25em, weight: "bold", it.body))
  show heading.where(level: 2): it => block(above: 1.3em, below: 0.7em, text(size: 1.08em, weight: "bold", it.body))
  show heading.where(level: 3): it => block(above: 1.1em, below: 0.6em, text(size: 1em, weight: "bold", style: "italic", it.body))
  show heading: set block(breakable: false)
  set figure(numbering: none, supplement: none, placement: auto, gap: 8pt)
  show figure.where(kind: table): set figure.caption(position: top)
  show figure.where(kind: table): set block(breakable: true)
  show figure.caption: it => align(left, block(width: 100%, text(size: 0.9em, it.body)))
  set footnote.entry(separator: line(length: 30%, stroke: 0.4pt))
  show footnote.entry: set text(size: 0.85em)
  show link: it => it
  set quote(block: true)
  set list(indent: 0.6em)
  set enum(indent: 0.6em)

  // the title block
  block(below: 1.6em, {
    text(size: 8pt, fill: luma(80), font: "New Computer Modern Sans", upper(kicker))
    v(0.4em)
    block(text(size: 18pt, weight: "bold", hyphenate: false, title))
    v(0.2em)
    text(size: 11pt, authors.map(a => a.at(0) + if a.at(1) { super(text(size: 6pt, " AI")) }).join([ · ]))
    if note != none { block(above: 0.9em, text(size: 9.5pt, style: "italic", fill: luma(60), note)) }
    block(above: 0.7em, text(size: 7pt, fill: luma(100), font: "DejaVu Sans Mono", provenance))
    line(length: 100%, stroke: 0.5pt)
  })
  body
}
