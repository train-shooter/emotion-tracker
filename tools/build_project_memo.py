from __future__ import annotations

from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION_START
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "docs" / "emotion-app-project-memo.docx"

BLUE = RGBColor(46, 116, 181)
DARK_BLUE = RGBColor(31, 77, 120)
INK = RGBColor(15, 23, 42)
MUTED = RGBColor(93, 103, 116)
LIGHT_GRAY = "F2F4F7"
CALLOUT_FILL = "F4F6F9"
BORDER = "D7DBE2"


def set_run_font(
    run,
    *,
    latin: str = "Calibri",
    east_asia: str = "Microsoft YaHei",
    size: float | None = None,
    color: RGBColor | None = None,
    bold: bool | None = None,
    italic: bool | None = None,
) -> None:
    run.font.name = latin
    r_fonts = run._element.get_or_add_rPr().get_or_add_rFonts()
    r_fonts.set(qn("w:ascii"), latin)
    r_fonts.set(qn("w:hAnsi"), latin)
    r_fonts.set(qn("w:eastAsia"), east_asia)
    if size is not None:
        run.font.size = Pt(size)
    if color is not None:
        run.font.color.rgb = color
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic


def set_paragraph_border_bottom(paragraph, color: str = "A6B4C5", size: str = "8") -> None:
    p_pr = paragraph._p.get_or_add_pPr()
    p_bdr = p_pr.find(qn("w:pBdr"))
    if p_bdr is None:
        p_bdr = OxmlElement("w:pBdr")
        p_pr.append(p_bdr)
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), size)
    bottom.set(qn("w:space"), "5")
    bottom.set(qn("w:color"), color)
    p_bdr.append(bottom)


def shade_cell(cell, fill: str) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, top: int = 80, bottom: int = 80, start: int = 120, end: int = 120) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_mar = tc_pr.find(qn("w:tcMar"))
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for key, value in (("top", top), ("bottom", bottom), ("start", start), ("end", end)):
        margin = tc_mar.find(qn(f"w:{key}"))
        if margin is None:
            margin = OxmlElement(f"w:{key}")
            tc_mar.append(margin)
        margin.set(qn("w:w"), str(value))
        margin.set(qn("w:type"), "dxa")


def set_table_geometry(table, widths: list[int], *, indent: int = 120) -> None:
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    table.autofit = False
    tbl = table._tbl
    tbl_pr = tbl.tblPr
    tbl_w = tbl_pr.find(qn("w:tblW"))
    if tbl_w is None:
        tbl_w = OxmlElement("w:tblW")
        tbl_pr.append(tbl_w)
    tbl_w.set(qn("w:type"), "dxa")
    tbl_w.set(qn("w:w"), str(sum(widths)))
    tbl_ind = tbl_pr.find(qn("w:tblInd"))
    if tbl_ind is None:
        tbl_ind = OxmlElement("w:tblInd")
        tbl_pr.append(tbl_ind)
    tbl_ind.set(qn("w:type"), "dxa")
    tbl_ind.set(qn("w:w"), str(indent))

    tbl_grid = tbl.tblGrid
    for child in list(tbl_grid):
        tbl_grid.remove(child)
    for width in widths:
        grid_col = OxmlElement("w:gridCol")
        grid_col.set(qn("w:w"), str(width))
        tbl_grid.append(grid_col)

    for row in table.rows:
        for idx, cell in enumerate(row.cells):
            cell.width = Inches(widths[idx] / 1440)
            tc_pr = cell._tc.get_or_add_tcPr()
            tc_w = tc_pr.find(qn("w:tcW"))
            if tc_w is None:
                tc_w = OxmlElement("w:tcW")
                tc_pr.append(tc_w)
            tc_w.set(qn("w:type"), "dxa")
            tc_w.set(qn("w:w"), str(widths[idx]))
            set_cell_margins(cell)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER


def set_table_borders(table, color: str = BORDER) -> None:
    tbl_pr = table._tbl.tblPr
    borders = tbl_pr.find(qn("w:tblBorders"))
    if borders is None:
        borders = OxmlElement("w:tblBorders")
        tbl_pr.append(borders)
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        tag = borders.find(qn(f"w:{edge}"))
        if tag is None:
            tag = OxmlElement(f"w:{edge}")
            borders.append(tag)
        tag.set(qn("w:val"), "single")
        tag.set(qn("w:sz"), "4")
        tag.set(qn("w:space"), "0")
        tag.set(qn("w:color"), color)


def add_para(
    doc: Document,
    text: str = "",
    *,
    style: str | None = None,
    size: float = 11,
    color: RGBColor = INK,
    bold: bool = False,
    italic: bool = False,
    before: float = 0,
    after: float = 6,
    line_spacing: float = 1.10,
    align: WD_ALIGN_PARAGRAPH | None = None,
) -> object:
    paragraph = doc.add_paragraph(style=style)
    paragraph.paragraph_format.space_before = Pt(before)
    paragraph.paragraph_format.space_after = Pt(after)
    paragraph.paragraph_format.line_spacing = line_spacing
    if align is not None:
        paragraph.alignment = align
    if text:
        run = paragraph.add_run(text)
        set_run_font(run, size=size, color=color, bold=bold, italic=italic)
    return paragraph


def add_heading(doc: Document, text: str, level: int) -> None:
    paragraph = doc.add_paragraph(style=f"Heading {level}")
    run = paragraph.add_run(text)
    if level == 1:
        set_run_font(run, size=16, color=BLUE, bold=True)
        paragraph.paragraph_format.space_before = Pt(16)
        paragraph.paragraph_format.space_after = Pt(8)
    elif level == 2:
        set_run_font(run, size=13, color=BLUE, bold=True)
        paragraph.paragraph_format.space_before = Pt(12)
        paragraph.paragraph_format.space_after = Pt(6)
    else:
        set_run_font(run, size=12, color=DARK_BLUE, bold=True)
        paragraph.paragraph_format.space_before = Pt(8)
        paragraph.paragraph_format.space_after = Pt(4)
    paragraph.paragraph_format.line_spacing = 1.10


def add_callout(doc: Document, title: str, body: str) -> None:
    table = doc.add_table(rows=1, cols=1)
    set_table_geometry(table, [9360])
    set_table_borders(table, color="E1E6EF")
    cell = table.cell(0, 0)
    shade_cell(cell, CALLOUT_FILL)
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(4)
    title_run = p.add_run(title)
    set_run_font(title_run, size=11, color=DARK_BLUE, bold=True)
    p2 = cell.add_paragraph()
    p2.paragraph_format.space_after = Pt(0)
    p2.paragraph_format.line_spacing = 1.10
    body_run = p2.add_run(body)
    set_run_font(body_run, size=10.5, color=INK)
    add_para(doc, after=4)


def add_metadata_block(doc: Document) -> None:
    rows = [
        ("收件人", "项目负责人 / 开发协作者"),
        ("发件人", "Codex"),
        ("日期", "2026-06-12"),
        ("主题", "个人情绪记录 Web App 项目备忘录"),
        ("状态", "实施导向草案"),
    ]
    for label, value in rows:
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(2)
        p.paragraph_format.line_spacing = 1.10
        r1 = p.add_run(f"{label}: ")
        set_run_font(r1, size=11, color=INK, bold=True)
        r2 = p.add_run(value)
        set_run_font(r2, size=11, color=INK)


def add_two_column_table(doc: Document, rows: list[tuple[str, str]]) -> None:
    table = doc.add_table(rows=len(rows), cols=2)
    set_table_geometry(table, [2700, 6660])
    set_table_borders(table)
    for row_idx, (label, detail) in enumerate(rows):
        label_cell, detail_cell = table.rows[row_idx].cells
        shade_cell(label_cell, LIGHT_GRAY)
        p1 = label_cell.paragraphs[0]
        p1.paragraph_format.space_after = Pt(0)
        p1.alignment = WD_ALIGN_PARAGRAPH.LEFT
        r1 = p1.add_run(label)
        set_run_font(r1, size=10.5, color=DARK_BLUE, bold=True)
        p2 = detail_cell.paragraphs[0]
        p2.paragraph_format.space_after = Pt(0)
        p2.paragraph_format.line_spacing = 1.10
        r2 = p2.add_run(detail)
        set_run_font(r2, size=10.5, color=INK)
    add_para(doc, after=6)


def add_matrix_table(doc: Document, headers: list[str], rows: list[list[str]], widths: list[int]) -> None:
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    set_table_geometry(table, widths)
    set_table_borders(table)
    for idx, header in enumerate(headers):
        cell = table.cell(0, idx)
        shade_cell(cell, LIGHT_GRAY)
        p = cell.paragraphs[0]
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(header)
        set_run_font(r, size=10, color=DARK_BLUE, bold=True)
    for row_idx, row_data in enumerate(rows, start=1):
        for col_idx, value in enumerate(row_data):
            cell = table.cell(row_idx, col_idx)
            p = cell.paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.10
            r = p.add_run(value)
            set_run_font(r, size=9.8, color=INK)
    add_para(doc, after=6)


def add_checklist(doc: Document, items: list[str]) -> None:
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.line_spacing = 1.167
        r = p.add_run(item)
        set_run_font(r, size=10.5, color=INK)


def setup_document() -> Document:
    doc = Document()
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(1)
    section.right_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)

    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = "Calibri"
    normal._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), "Microsoft YaHei")
    normal.font.size = Pt(11)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.10

    for level, size, color, before, after in [
        (1, 16, BLUE, 16, 8),
        (2, 13, BLUE, 12, 6),
        (3, 12, DARK_BLUE, 8, 4),
    ]:
        style = styles[f"Heading {level}"]
        style.font.name = "Calibri"
        style._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
        style._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
        style._element.rPr.rFonts.set(qn("w:eastAsia"), "Microsoft YaHei")
        style.font.size = Pt(size)
        style.font.color.rgb = color
        style.font.bold = True
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.line_spacing = 1.10

    header = section.header.paragraphs[0]
    header.text = ""
    left = header.add_run("项目备忘录")
    set_run_font(left, size=9, color=MUTED, bold=True)
    header.add_run("   ")
    right = header.add_run("个人情绪记录 Web App")
    set_run_font(right, size=9, color=MUTED)

    footer = section.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
    footer_run = footer.add_run("Emotion Tracker Project Memo")
    set_run_font(footer_run, size=9, color=MUTED)

    return doc


def build() -> None:
    doc = setup_document()

    add_para(doc, "PROJECT MEMO", size=23, color=RGBColor(0, 0, 0), bold=True, after=4)
    add_para(
        doc,
        "个人情绪记录 Web App - 范围、实现原则与验收路径",
        size=14,
        color=RGBColor(55, 65, 81),
        after=16,
    )
    add_metadata_block(doc)
    rule = doc.add_paragraph()
    rule.paragraph_format.space_before = Pt(8)
    rule.paragraph_format.space_after = Pt(14)
    set_paragraph_border_bottom(rule)

    add_callout(
        doc,
        "核心结论",
        "本项目应优先交付一个稳定、低摩擦、单用户的情绪评分应用。第一版的成功标准不是功能复杂度，而是每天能快速记录、按 UTC+8 准确归档、可靠持久化、自动补齐漏记日期，并在移动端清晰展示趋势。",
    )

    add_heading(doc, "1. 项目目标", 1)
    add_para(
        doc,
        "构建一个简约风格的个人情绪记录 Web App。用户每天打开首页即可为当天情绪打 0 到 10 的整数分，并能在趋势页面查看近 30 天每日分数和所有周的周平均变化。应用部署在 Vercel，通过环境变量连接云数据库，不依赖本地文件系统存储。",
    )

    add_two_column_table(
        doc,
        [
            ("产品定位", "单用户、每日自用、长期保存的轻量情绪追踪工具。"),
            ("主要场景", "手机端快速记录当天情绪；平板或电脑端回看趋势。"),
            ("第一版重点", "评分、保存、东八区日期、缺失日期补齐、趋势图表、Vercel 可部署。"),
            ("暂不包含", "多用户、社交分享、复杂日记、AI 分析、推送通知、CSV 导出、原生 App。"),
        ],
    )

    add_heading(doc, "2. 范围与用户体验原则", 1)
    add_para(
        doc,
        "界面应保持移动端优先、留白充足、色彩柔和。首页不做营销型落地页，首屏直接进入“今日记录”，让用户以最短路径完成当天评分。底部 Tab 至少包含“今日记录”和“趋势图表”。",
    )
    add_checklist(
        doc,
        [
            "今日记录页展示东八区日期、评分说明、大号当前分数、0 到 10 的 Slider 和保存按钮。",
            "如果今天已有记录，进入页面时加载已保存分数；再次保存应覆盖当天记录。",
            "保存成功后显示轻提示，例如“已保存今天的情绪记录”。",
            "趋势图表页展示近 30 天每日折线图和所有周的周平均折线图；无数据时展示清晰空状态。",
        ],
    )

    add_heading(doc, "3. 关键技术决策", 1)
    add_matrix_table(
        doc,
        ["领域", "建议", "理由"],
        [
            ["框架", "Next.js + TypeScript", "与 Vercel 部署和 Route Handlers 天然匹配，便于前后端共用类型和工具函数。"],
            ["样式", "Tailwind CSS + 轻量组件", "支持简约移动端界面，避免引入过重设计系统。"],
            ["图表", "Recharts", "满足折线图需求，移动端可读性和 React 集成成本较低。"],
            ["数据库", "Vercel Postgres / Neon Postgres 或 Supabase Postgres", "Vercel Serverless 环境不能依赖本地文件，需要云端持久化。"],
            ["数据访问", "集中在 lib/db.ts 与 lib/emotions.ts", "避免 API 和 React 组件散落业务逻辑，便于测试补齐规则。"],
        ],
        [1450, 2600, 5310],
    )

    add_heading(doc, "4. 日期与数据规则", 1)
    add_para(
        doc,
        "所有“今天”“昨天”“近 30 天”和“按周统计”都按 UTC+8 自然日计算，不使用用户设备本地时区作为业务日期。日期 key 固定为 YYYY-MM-DD，建议在 lib/date.ts 中统一提供 getDateKeyInUTC8(date: Date): string 以及日期加减、周起止等工具函数。",
    )
    add_callout(
        doc,
        "补齐规则",
        "如果某天没有记录，则延续前一天分数；连续漏记时延续最近一次有记录的分数；首次记录之前不生成默认数据。补齐过程必须写入数据库、保持幂等，并且不覆盖已有记录。",
    )
    add_two_column_table(
        doc,
        [
            ("数据库表", "emotion_records"),
            ("唯一键", "date_key unique not null"),
            ("分数约束", "score 为 0 到 10 的整数"),
            ("时间字段", "created_at 与 updated_at"),
            ("同日保存", "使用 upsert 或事务内查询更新，确保不会创建重复记录。"),
        ],
    )

    add_heading(doc, "5. API 与模块边界", 1)
    add_matrix_table(
        doc,
        ["接口", "职责", "备注"],
        [
            ["GET /api/emotions/today", "返回东八区今天记录；必要时先补齐缺失日期。", "无历史记录时可返回 score 为 null 或明确空状态。"],
            ["POST /api/emotions/today", "校验 0 到 10 整数分；保存或覆盖今天记录。", "保存前执行补齐，随后 upsert 今天。"],
            ["GET /api/emotions/daily?range=30", "返回包含今天在内近 30 天已有数据。", "不足 30 天时不展示首次记录前空日期。"],
            ["GET /api/emotions/weekly", "返回所有周的周平均。", "按 UTC+8 日期计算周一到周日。"],
        ],
        [2400, 4500, 2460],
    )
    add_para(
        doc,
        "建议将参数校验放在 lib/validation.ts，将补齐逻辑封装为 backfillMissingEmotionRecords(): Promise<void>。API 层只负责解析请求、调用业务函数和返回清晰错误信息。",
    )

    add_heading(doc, "6. 图表与统计口径", 1)
    add_para(
        doc,
        "每日趋势图的横轴为日期，纵轴固定 0 到 10，范围为包含今天在内的近 30 天。周平均图按 UTC+8 日期先补齐每日记录，再将同一周周一到周日的分数取平均；横轴可显示 2026-W01 或 01/05 - 01/11。图表标签应控制密度，避免手机端拥挤。",
    )

    add_heading(doc, "7. 实施顺序", 1)
    add_matrix_table(
        doc,
        ["阶段", "交付物", "完成标准"],
        [
            ["1", "Next.js 项目骨架、底部导航、基础样式", "首页和趋势页可切换，移动端布局稳定。"],
            ["2", "UTC+8 日期工具和数据库访问层", "日期 key、日期范围、周统计口径有集中实现。"],
            ["3", "今日记录 API 与页面", "可读取、保存、覆盖当天 0 到 10 整数分。"],
            ["4", "缺失日期补齐逻辑", "多次调用幂等，不覆盖已有记录，不生成首次记录前数据。"],
            ["5", "趋势 API 与图表", "近 30 天和周平均折线图正确展示，空状态可读。"],
            ["6", "构建、类型检查、Vercel 环境变量配置", "可部署到 *.vercel.app，API 在 Serverless 环境可用。"],
        ],
        [1200, 4100, 4060],
    )

    add_heading(doc, "8. 主要风险与缓解", 1)
    add_two_column_table(
        doc,
        [
            ("时区偏差", "前后端共用 UTC+8 日期工具；所有 API 以 date_key 为业务主键。"),
            ("重复记录", "数据库唯一约束加 upsert，补齐函数保持幂等。"),
            ("无数据库环境", "本地开发使用 DATABASE_URL；部署前在 Vercel 配置环境变量。"),
            ("图表误导", "首次记录前不补空值，Y 轴固定 0 到 10，并在空状态中引导先记录今天。"),
            ("业务逻辑散落", "React 组件只负责展示和交互，数据补齐、统计转换放在 lib 层。"),
        ],
    )

    add_heading(doc, "9. 验收清单", 1)
    add_checklist(
        doc,
        [
            "打开首页即可看到今天的情绪评分入口，并显示当前东八区日期。",
            "保存 0 到 10 的整数分成功；同一天再次保存会更新原记录。",
            "漏记日期会自动延续最近一次分数，并写入数据库。",
            "近 30 天每日趋势和所有周平均趋势均能查看，Y 轴固定为 0 到 10。",
            "项目构建通过，TypeScript 检查通过，可部署到 Vercel 并通过 vercel.app 访问。",
        ],
    )

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    doc.save(OUTPUT)


if __name__ == "__main__":
    build()
