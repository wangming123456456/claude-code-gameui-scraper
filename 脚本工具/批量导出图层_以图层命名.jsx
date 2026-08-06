/**
 * 批量导出图层 - 自定义命名 v3
 * 遍历所有可见图层导出 PNG（不修改原文档）
 *
 * PS → 文件 → 脚本 → 浏览 → 选择本文件
 */

if (app.documents.length === 0) {
    alert("请先打开一个 PSD 文件！");
    exit();
}

// ===== 1. 模式选择 =====
var modeDlg = new Window("dialog", "导出模式");
modeDlg.orientation = "column";
modeDlg.alignChildren = "left";
modeDlg.add("statictext", undefined, "请选择导出模式：");
var r1 = modeDlg.add("radiobutton", undefined, "按画布大小导出");
var r2 = modeDlg.add("radiobutton", undefined, "按图层大小裁剪");
r2.value = true;
var btnG = modeDlg.add("group"); btnG.alignment = "center";
var okB = btnG.add("button", undefined, "确定");
var cancelB = btnG.add("button", undefined, "取消");
var mode = -1;
okB.onClick = function() { mode = r1.value ? 0 : 1; modeDlg.close(); };
cancelB.onClick = function() { modeDlg.close(); };
modeDlg.show();
if (mode === -1) { alert("已取消"); exit(); }

// ===== 2. 命名方式 =====
var nameDlg = new Window("dialog", "命名方式");
nameDlg.orientation = "column";
nameDlg.alignChildren = "left";
nameDlg.add("statictext", undefined, "选择命名方式：");
var n1 = nameDlg.add("radiobutton", undefined, "用图层名命名");
var n2 = nameDlg.add("radiobutton", undefined, "自定义前缀 + 序号");
n1.value = true;
var ig = nameDlg.add("group"); ig.orientation = "row";
ig.add("statictext", undefined, "前缀名：");
var inp = ig.add("edittext", undefined, "");
inp.preferredSize.width = 200;
inp.enabled = false;
n2.onClick = function() { inp.enabled = true; inp.active = true; };
n1.onClick = function() { inp.enabled = false; };
var bg = nameDlg.add("group"); bg.alignment = "center";
var ok2 = bg.add("button", undefined, "确定");
var ca2 = bg.add("button", undefined, "取消");
var namingMode = -1;
var prefixText = "";
ok2.onClick = function() {
    namingMode = n1.value ? 0 : 1;
    prefixText = inp.text;
    if (namingMode === 1 && prefixText === "") { alert("请输入前缀名"); return; }
    nameDlg.close();
};
ca2.onClick = function() { nameDlg.close(); };
nameDlg.show();
if (namingMode === -1) { alert("已取消"); exit(); }

// ===== 3. 选目录 =====
var exportDir = Folder.selectDialog("选择导出目录");
if (exportDir === null) { alert("已取消"); exit(); }

// ===== 4. 导出 =====
var doc = app.activeDocument;
var startTime = new Date().getTime();
var exportedCount = 0;
var seqNum = 0;
var skipCount = 0;
var errorCount = 0;
var errorMsg = "";

walkLayers(doc.layers);

function walkLayers(layers) {
    for (var i = 0; i < layers.length; i++) {
        var layer = layers[i];
        if (layer.typename === "LayerSet") { walkLayers(layer.layers); continue; }
        if (!layer.visible) { skipCount++; continue; }
        if (layer.isBackgroundLayer) { skipCount++; continue; }
        try {
            var b = layer.bounds;
            if (b[2].value - b[0].value < 1 || b[3].value - b[1].value < 1) { skipCount++; continue; }
        } catch (e) { skipCount++; continue; }
        exportOne(layer);
    }
}

function formatSeqNum(num) {
    if (num < 10) {
        return "0" + num;
    }
    return String(num);
}

function exportOne(layer) {

    // 生成文件名
    var baseName = "";
    if (namingMode === 1) {
        baseName = prefixText + "_" + formatSeqNum(seqNum);
        seqNum++;
    } else {
        baseName = layer.name;
        baseName = baseName.replace(/[\\\/:*?"<>|]/g, "_");
        baseName = baseName.replace(/\s+/g, "_");
        baseName = baseName.replace(/_+/g, "_");
        baseName = baseName.replace(/^_|_$/g, "");
        if (baseName === "") { baseName = "layer_" + exportedCount; }
    }

    // 避免重名 (_0 开始)
    var saveFile = new File(exportDir + "/" + baseName + ".png");
    var n = 0;
    while (saveFile.exists) {
        saveFile = new File(exportDir + "/" + baseName + "_" + n + ".png");
        n++;
    }

    try {
        // 复制整个文档（不碰原文档）
        var tmp = doc.duplicate();

        // 在副本里隐藏其他所有图层
        hideAllExcept(tmp, layer.name);

        // 裁剪（可选）
        if (mode === 1) {
            try { tmp.trim(TrimType.TRANSPARENT); } catch (e) {}
        }

        var pngOpt = new PNGSaveOptions();
        pngOpt.compression = 6;
        pngOpt.interlaced = false;
        var savePath = saveFile.fullName;
        if (savePath.indexOf(".png") === -1) { savePath += ".png"; }
        tmp.saveAs(new File(savePath), pngOpt, true);
        tmp.close(SaveOptions.DONOTSAVECHANGES);
        exportedCount++;

    } catch (e) {
        errorCount++;
        errorMsg += layer.name + "\n";
    }
}

// 在副本文档中只保留目标图层可见
function hideAllExcept(tmpDoc, targetName) {
    for (var i = 0; i < tmpDoc.layers.length; i++) {
        var l = tmpDoc.layers[i];
        if (l.typename === "LayerSet") {
            hideLayerSetExcept(l, targetName);
        } else if (l.name !== targetName) {
            l.visible = false;
        }
    }
}

function hideLayerSetExcept(group, targetName) {
    for (var i = 0; i < group.layers.length; i++) {
        var l = group.layers[i];
        if (l.typename === "LayerSet") {
            hideLayerSetExcept(l, targetName);
        } else if (l.name !== targetName) {
            l.visible = false;
        }
    }
}

// ===== 5. 完成 =====
var elapsed = (new Date().getTime() - startTime) / 1000;
var modeText = (mode === 0) ? "画布大小" : "裁剪到图层";
var nameText = (namingMode === 0) ? "图层名" : prefixText + "_0...";
var msg = "导出完成！\n模式: " + modeText + "\n命名: " + nameText + "\n\n"
    + "成功: " + exportedCount + " 个\n"
    + "跳过: " + skipCount + " 个\n"
    + "失败: " + errorCount + " 个\n"
    + "用时: " + elapsed + " 秒\n"
    + "目录: " + exportDir.fsName;
if (errorCount > 0) { msg += "\n\n失败的图层:\n" + errorMsg; }
alert(msg);
