import json, requests

API_KEY = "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"
HEADERS = {
    "Authorization": f"Bearer {API_KEY}",
    "Notion-Version": "2022-06-28",
    "Content-Type": "application/json"
}
PARENT_ID = "36aedf71-069e-80d8-97df-d1127b626aff"

FILES = [
    ("红警OL-MJ生图提示词", r"d:\VS\红警OL-AI生图提示词.md"),
    ("红警OL-GPT生图提示词", r"d:\VS\红警OL-AI-GPT生图提示词.md"),
    ("红警OL-NanoBanana2生图提示词", r"d:\VS\红警OL-AI-NanoBanana2生图提示词.md"),
]

def split_long_text(text, max_len=2000):
    """将长文本拆分为多个不超过max_len的块"""
    chunks = []
    while len(text) > max_len:
        split_at = text.rfind('\n', 0, max_len)
        if split_at == -1:
            split_at = text.rfind(' ', 0, max_len)
        if split_at == -1:
            split_at = max_len
        chunks.append(text[:split_at])
        text = text[split_at:].lstrip()
    if text:
        chunks.append(text)
    return chunks

def make_rich_text(text):
    """创建rich_text数组"""
    chunks = split_long_text(text)
    rich_text = []
    for i, chunk in enumerate(chunks):
        rich_text.append({"type": "text", "text": {"content": chunk}})
    return rich_text

def make_paragraph(text):
    """创建段落block"""
    return {
        "object": "block", "type": "paragraph",
        "paragraph": {"rich_text": make_rich_text(text)}
    }

def make_heading(text, level=1):
    """创建标题block"""
    lvl = min(level, 3)
    return {
        "object": "block", "type": f"heading_{lvl}",
        f"heading_{lvl}": {"rich_text": make_rich_text(text)}
    }

def make_code(text, lang="markdown"):
    """创建代码块——长代码拆分多个block"""
    blocks = []
    chunks = split_long_text(text, 1800)
    for chunk in chunks:
        blocks.append({
            "object": "block", "type": "code",
            "code": {"language": lang, "rich_text": [{"type": "text", "text": {"content": chunk}}]}
        })
    return blocks

def upload_blocks(page_id, blocks):
    """分批上传blocks"""
    for i in range(0, len(blocks), 100):
        batch = blocks[i:i+100]
        body = {"children": batch}
        try:
            requests.patch(
                f"https://api.notion.com/v1/blocks/{page_id}/children",
                headers=HEADERS, json=body, timeout=30
            )
            print(f"  [{i+1}-{min(i+100, len(blocks))}/{len(blocks)}]")
        except Exception as e:
            print(f"  ERR: {e}")


for title, filepath in FILES:
    print(f"\n=== {title} ===")

    with open(filepath, "r", encoding="utf-8") as f:
        lines = f.readlines()

    # 创建页面
    page_data = {
        "parent": {"page_id": PARENT_ID},
        "properties": {"title": [{"text": {"content": title}}]}
    }
    resp = requests.post("https://api.notion.com/v1/pages", headers=HEADERS, json=page_data)
    page_id = resp.json()["id"]
    print(f"Page: {page_id}")

    blocks = []
    i = 0
    while i < len(lines):
        line = lines[i].rstrip()

        if line == "":
            i += 1
            continue

        # 代码块
        if line.startswith("```"):
            lang = line[3:].strip() or "markdown"
            code_lines = []
            i += 1
            while i < len(lines) and not lines[i].startswith("```"):
                code_lines.append(lines[i])
                i += 1
            code_text = "".join(code_lines)
            blocks.extend(make_code(code_text, lang))
            i += 1  # skip closing ```
            continue

        # 标题
        if line.startswith("# "):
            blocks.append(make_heading(line[2:].strip(), 1))
            i += 1
            continue
        if line.startswith("## "):
            blocks.append(make_heading(line[2:].strip(), 2))
            i += 1
            continue
        if line.startswith("### "):
            blocks.append(make_heading(line[3:].strip(), 3))
            i += 1
            continue

        # 表格行——收集连续表格行
        if line.startswith("|") and line.endswith("|"):
            table_lines = [line]
            i += 1
            while i < len(lines) and lines[i].strip().startswith("|"):
                table_lines.append(lines[i].strip())
                i += 1
            blocks.append(make_paragraph(" | ".join(table_lines)))
            continue

        # 空行/分隔线
        if line.startswith("---") or line.startswith("==="):
            blocks.append({
                "object": "block", "type": "divider", "divider": {}
            })
            i += 1
            continue

        # 列表
        if line.strip().startswith("- ") or line.strip().startswith("* "):
            list_lines = [line.strip()]
            i += 1
            while i < len(lines) and (lines[i].strip().startswith("- ") or lines[i].strip().startswith("* ") or lines[i].strip().startswith("  ")):
                list_lines.append(lines[i].strip())
                i += 1
            for item in list_lines:
                text = item.lstrip("- *").strip()
                if text:
                    blocks.append({
                        "object": "block", "type": "bulleted_list_item",
                        "bulleted_list_item": {"rich_text": make_rich_text(text)}
                    })
            continue

        # 普通段落——收集连续非空行
        para_lines = [line]
        i += 1
        while i < len(lines) and lines[i].strip() != "" and not lines[i].startswith("```") and not lines[i].startswith("#") and not lines[i].startswith("|") and not lines[i].startswith("- ") and not lines[i].startswith("* ") and not lines[i].startswith("---"):
            para_lines.append(lines[i].rstrip())
            i += 1
        blocks.append(make_paragraph("\n".join(para_lines)))

    print(f"Total blocks: {len(blocks)}")
    upload_blocks(page_id, blocks)

print("\nDone!")
