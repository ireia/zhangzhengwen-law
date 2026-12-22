#!/usr/bin/env python3
"""Convert the 10 legal articles (.docx) into Decap CMS compatible Markdown files.

Usage: python3 scripts/convert-docx.py
Source: ../网站文章/*.docx  (relative to the website folder)
Output: content/articles/*.md
"""
import glob
import json
import os
import re
import zipfile
import xml.etree.ElementTree as ET

W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
NS = {"w": W}
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(os.path.dirname(ROOT), "网站文章")
OUT = os.path.join(ROOT, "content", "articles")
DATE = "2026-12-22"

META = {
    "一文理清涉外家事案件的“送达”难题.docx": {
        "slug": "cross-border-service-of-process-family-cases",
        "title_en": "Service of Process in Cross-Border Family Cases: A Practical Guide",
        "summary_en": "When a spouse or heir lives overseas, serving court documents lawfully can stall the entire case. This article explains the three categories of service, when cross-border service is actually required, and why defective service can lead to retrial or non-recognition abroad.",
        "category": "涉外程序", "category_en": "Cross-Border Procedure",
        "tags": ["涉外送达", "涉外家事", "域外送达", "诉讼程序"],
    },
    "一文讲清涉外离婚法律实务.docx": {
        "slug": "cross-border-divorce-practice-guide",
        "title_en": "Cross-Border Divorce in China: Procedure and Applicable Law",
        "summary_en": "What counts as a foreign-related divorce, where to file for an agreement or contested divorce, and which country's law applies — a clear walkthrough of jurisdiction, civil registration and litigation essentials.",
        "category": "涉外婚姻", "category_en": "Cross-Border Marriage",
        "tags": ["涉外离婚", "协议离婚", "法院管辖", "法律适用"],
    },
    "一文讲清涉外继承法律实务.docx": {
        "slug": "cross-border-inheritance-practice-guide",
        "title_en": "Cross-Border Inheritance in China: Notarization and Litigation",
        "summary_en": "From notarized certificates of inheritance to court proceedings, this guide covers jurisdiction, required documents and how overseas heirs can handle a Chinese estate without travelling to China.",
        "category": "涉外继承", "category_en": "Cross-Border Inheritance",
        "tags": ["涉外继承", "继承权公证", "海外继承人", "遗产"],
    },
    "加入外籍后，国内资产如何汇出？.docx": {
        "slug": "removing-chinese-assets-abroad-after-naturalization",
        "title_en": "How to Transfer Chinese Assets Abroad After Becoming a Foreign National",
        "summary_en": "China's immigration property transfer approval mechanism allows lawfully owned pre-immigration assets to be converted and remitted overseas in a single approved transaction. This article explains eligibility, documents, procedure and practical points.",
        "category": "资产转移", "category_en": "Asset Transfer",
        "tags": ["移民财产转移", "购付汇核准", "外汇", "加入外籍"],
        "featured": True,
    },
    "国外法院的离婚判决，在国内如何产生效力？.docx": {
        "slug": "recognition-of-foreign-divorce-judgments-in-china",
        "title_en": "How to Have a Foreign Divorce Judgment Recognized in China",
        "summary_en": "A foreign divorce decree does not take effect automatically in mainland China. This article explains who may apply, which intermediate court has jurisdiction, the legal basis for review and why recognition matters before remarriage.",
        "category": "涉外婚姻", "category_en": "Cross-Border Marriage",
        "tags": ["外国离婚判决", "承认判决", "中级人民法院", "再婚"],
    },
    "外籍人士取得的保险理赔金，能否汇出境外？.docx": {
        "slug": "remittance-of-insurance-proceeds-for-foreign-nationals",
        "title_en": "Can Insurance Proceeds in China Be Remitted Abroad by Foreign Nationals?",
        "summary_en": "Whether life, health or participating insurance payouts can be sent overseas depends on policy type, nature of the payment and the timing of any nationality change. This article sets out the analytical framework.",
        "category": "资产转移", "category_en": "Asset Transfer",
        "tags": ["保险理赔金", "外汇", "经常项目", "资本项目", "外籍人士"],
        "featured": True,
    },
    "外籍人士沪上房产出售后，售房款汇出境外的实务分享.docx": {
        "slug": "remitting-sale-proceeds-of-shanghai-property-abroad",
        "title_en": "Remitting Proceeds from the Sale of Shanghai Property Abroad: A Case Study",
        "summary_en": "Based on a real case handled by our team, this article walks through path assessment, notarized power of attorney, opening a domestic account, selling the property and obtaining foreign exchange approval for an overseas Chinese seller.",
        "category": "资产转移", "category_en": "Asset Transfer",
        "tags": ["售房款汇出", "上海房产", "移民财产转移", "委托公证"],
        "featured": True,
    },
    "外籍人士继承国内遗产后，如何合法转移至境外？.docx": {
        "slug": "transferring-inherited-chinese-estate-abroad",
        "title_en": "Transferring an Inherited Chinese Estate Abroad Lawfully",
        "summary_en": "The inheritance property transfer channel is the official route for foreign nationals and overseas Chinese residents to convert and remit inherited Chinese assets. This article details eligibility, approving authorities, documents and review focus.",
        "category": "资产转移", "category_en": "Asset Transfer",
        "tags": ["继承财产转移", "外汇局", "遗产汇出", "外籍继承人"],
        "featured": True,
    },
    "继承房屋与后续出售涉及税费全解析.docx": {
        "slug": "taxes-on-inherited-property-and-subsequent-sale",
        "title_en": "Taxes on Inherited Real Estate and Its Subsequent Sale",
        "summary_en": "China has no inheritance tax, but selling an inherited property later can trigger significant tax. This article separates inheritance-stage and sale-stage treatment for statutory heirs, legatees and different division methods.",
        "category": "税务与房产", "category_en": "Tax & Real Estate",
        "tags": ["继承房产", "个人所得税", "契税", "增值税", "房产出售"],
    },
    "股权继承：继承人继承的究竟是什么？.docx": {
        "slug": "what-heirs-actually-inherit-in-equity-inheritance",
        "title_en": "Equity Inheritance: What Do Heirs Actually Inherit?",
        "summary_en": "Heirs inherit a shareholder's equity — not the company's assets — and the rights attached to it depend on the articles of association. This article explains self-benefit rights, governance rights and the limits of succession.",
        "category": "涉外继承", "category_en": "Cross-Border Inheritance",
        "tags": ["股权继承", "股东权利", "公司章程", "有限责任公司"],
    },
}


def para_info(para):
    text = "".join(t.text or "" for t in para.findall(".//w:t", NS)).strip()
    text = text.replace("\u00a0", " ").replace("\u3000", " ")
    text = re.sub(r"[ \t]+", " ", text).strip()
    ppr = para.find("w:pPr", NS)
    style = ppr.find("w:pStyle", NS).get(f"{{{W}}}val") if ppr is not None and ppr.find("w:pStyle", NS) is not None else ""
    sizes, bolds = set(), []
    for run in para.findall("w:r", NS):
        rpr = run.find("w:rPr", NS)
        sz = rpr.find("w:sz", NS) if rpr is not None else None
        if sz is not None:
            sizes.add(int(sz.get(f"{{{W}}}val")) / 2)
        bolds.append(rpr is not None and rpr.find("w:b", NS) is not None)
    return {"text": text, "style": style, "size": max(sizes) if sizes else 0, "bold": any(bolds)}


def escape_md(text):
    return text.replace("|", "\\|")


def convert(path):
    name = os.path.basename(path)
    meta = META[name]
    with zipfile.ZipFile(path) as z:
        root = ET.fromstring(z.read("word/document.xml"))
    paras = [para_info(p) for p in root.findall(".//w:body/w:p", NS)]
    paras = [p for p in paras if p["text"]]

    title = paras[0]["text"]
    author = ""
    for p in paras[1:4]:
        if p["text"].startswith("作者"):
            author = p["text"].replace("作者：", "").replace("作者:", "").strip()
            break

    # Drop title / author lines from the body (they live in frontmatter)
    body_paras = [p for p in paras if p["text"] != title and not p["text"].startswith("作者：")]

    lines = []
    i = 0
    in_callout = False
    while i < len(body_paras):
        p = body_paras[i]
        t = p["text"]
        nxt = body_paras[i + 1] if i + 1 < len(body_paras) else None

        # Section heading: standalone 2-digit number followed by heading text
        if re.fullmatch(r"\d{2}", t) and p["size"] >= 18 and nxt and nxt["size"] >= 14:
            in_callout = False
            lines.append(f"## {t}  {nxt['text']}")
            i += 2
            continue

        # Callout label: ▍导读 / ▍重要提示 / ▍《...》
        if (t.startswith("▍") or re.fullmatch(r"(导\s*读|前\s*言)", t)) and p["bold"]:
            label = t.lstrip("▍").strip()
            lines.append(f"> **{label}**")
            in_callout = True
            i += 1
            continue

        # Numbered marker: standalone small integer (sz ~13)
        if re.fullmatch(r"\d{1,2}", t) and p["size"] <= 14 and nxt:
            in_callout = False
            num = t
            lines.append("")
            lines.append(f"{num}. **{nxt['text']}**")
            i += 2
            # following sub-lines belonging to this numbered item
            while i < len(body_paras):
                q = body_paras[i]
                if re.fullmatch(r"\d{2}", q["text"]) or q["text"].startswith("▍") or (
                    re.fullmatch(r"\d{1,2}", q["text"]) and q["size"] <= 14
                ) or q["size"] >= 17:
                    break
                if q["bold"] and q["size"] >= 11 and not re.match(r"^[①②③④⑤⑥⑦⑧⑨⑩]", q["text"]):
                    lines.append(f"   **{q['text']}**")
                else:
                    lines.append(f"   {q['text']}")
                i += 1
            lines.append("")
            continue

        in_callout = False
        if p["bold"] and p["size"] >= 14:
            lines.append(f"### {t}")
        elif p["bold"] and len(t) < 60 and not t.endswith("。"):
            lines.append(f"**{t}**")
        else:
            lines.append(escape_md(t))
        i += 1

    body = "\n\n".join(x for x in lines if x.strip())
    body = re.sub(r"\n{3,}", "\n\n", body).strip()

    # Chinese summary = 导读 first paragraph if present, otherwise first body paragraph
    zh_summary = ""
    for idx, p in enumerate(paras[2:8], start=2):
        if p["text"].startswith("▍") or re.fullmatch(r"(导\s*读|前\s*言)", p["text"]):
            for q in paras[idx + 1: idx + 3]:
                if q["text"] and not re.fullmatch(r"\d{2}", q["text"]):
                    zh_summary = q["text"]
                    break
            break
    if not zh_summary:
        for p in paras[2:]:
            if len(p["text"]) > 40 and not p["text"].startswith("▍"):
                zh_summary = p["text"]
                break
    zh_summary = zh_summary.replace('"', "'").replace("\n", " ")[:220]
    en_summary = meta["summary_en"].replace('"', "'")
    front = [
        "---",
        f'title: "{title}"',
        f'title_en: "{meta["title_en"]}"',
        f'slug: "{meta["slug"]}"',
        f'date: "{DATE}"',
        f'author: "{author}"',
        f'category: "{meta["category"]}"',
        f'category_en: "{meta["category_en"]}"',
        f'tags: {json.dumps(meta["tags"], ensure_ascii=False)}',
        f'summary_zh: "{zh_summary}"',
        f'summary_en: "{en_summary}"',
        f'featured: {str(meta.get("featured", False)).lower()}',
        "---",
        "",
    ]

    os.makedirs(OUT, exist_ok=True)
    out_path = os.path.join(OUT, f"{meta['slug']}.md")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(front) + body + "\n")
    print(f"OK  {meta['slug']}.md  ({len(body)} chars)  author={author}")


if __name__ == "__main__":
    for p in sorted(glob.glob(os.path.join(SRC, "*.docx"))):
        if os.path.basename(p) in META:
            convert(p)
        else:
            print("SKIP unmapped:", p)
