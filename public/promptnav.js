(function () {
    console.log('Prompt Navigator running...');

    // Remove old panel if exists
    const oldPanel = document.getElementById("prompt-navigator-panel");
    if (oldPanel) oldPanel.remove();

    // Create floating button
    const panel = document.createElement("div");
    panel.id = "prompt-navigator-panel";
    Object.assign(panel.style, {
        position: "fixed",
        top: "5%",
        right: "5%",
        width: "50px",
        height: "50px",
        background: "#202123",
        border: "1px solid #444",
        borderRadius: "50%",
        zIndex: 9999,
        boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        cursor: "grab"
    });
    const dragIcon = document.createElement("div");
    dragIcon.innerText = "☰";
    dragIcon.style.color = "#fff";
    dragIcon.style.fontSize = "20px";
    panel.appendChild(dragIcon);

    // Create overlay
    const overlay = document.createElement("div");
    Object.assign(overlay.style, {
        position: "fixed",
        width: "300px",
        background: "#202123",
        border: "1px solid #444",
        borderRadius: "12px",
        zIndex: 9998,
        boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
        padding: "10px",
        display: "none",
        fontSize: "14px",
        transition: "opacity 0.3s"
    });

    // Overlay header
    const header = document.createElement("div");
    Object.assign(header.style, {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "8px"
    });
    const title = document.createElement("div");
    title.innerText = "User Prompts";
    title.style.color = "#fff";
    title.style.fontWeight = "600";
    const closeBtn = document.createElement("button");
    closeBtn.innerText = "×";
    Object.assign(closeBtn.style, {
        background: "transparent",
        border: "none",
        color: "#fff",
        cursor: "pointer",
        fontSize: "16px"
    });
    closeBtn.onclick = (e) => { e.stopPropagation(); overlay.style.opacity = "0"; setTimeout(() => overlay.style.display = "none", 300); };
    header.appendChild(title);
    header.appendChild(closeBtn);
    overlay.appendChild(header);

    document.body.appendChild(panel);
    document.body.appendChild(overlay);

    // Populate prompts
    function populatePrompts() {
        overlay.querySelectorAll("button.prompt-btn").forEach(b => b.remove());
        const msgs = document.querySelectorAll('div[data-message-author-role="user"] div.whitespace-pre-wrap');
        overlay.style.maxHeight = msgs.length > 5 ? "200px" : "none";
        overlay.style.overflowY = msgs.length > 5 ? "auto" : "visible";
        msgs.forEach(msg => {
            const btn = document.createElement("button");
            btn.className = "prompt-btn";
            let text = (msg.innerText || "").trim();
            if (text.length > 40) text = text.slice(0, 40) + "…";
            btn.innerText = text;
            Object.assign(btn.style, {
                display: "block", width: "100%", marginBottom: "6px", textAlign: "left",
                cursor: "pointer", border: "none", borderRadius: "8px", padding: "6px 8px",
                background: "#2a2b2f", color: "#e5e7eb", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"
            });
            btn.onmouseenter = () => btn.style.background = "#37383e";
            btn.onmouseleave = () => btn.style.background = "#2a2b2f";
            btn.onclick = () => {
                msg.scrollIntoView({ behavior: "smooth", block: "center" });
                msg.style.transition = "background 0.5s";
                msg.style.background = "#52525b33";
                setTimeout(() => msg.style.background = "", 1000);
                overlay.style.opacity = "0";
                setTimeout(() => overlay.style.display = "none", 300);
            };
            overlay.appendChild(btn);
        });
    }

    // Toggle overlay
    panel.addEventListener("click", () => {
        populatePrompts();
        if (overlay.style.display === "none") { overlay.style.display = "block"; overlay.style.opacity = "1"; }
        else { overlay.style.opacity = "0"; setTimeout(() => overlay.style.display = "none", 300); }

        const rect = panel.getBoundingClientRect();
        const oh = overlay.offsetHeight || 200;
        const ow = overlay.offsetWidth || 300;
        let top = rect.top; if (top + oh > window.innerHeight) top = window.innerHeight - oh - 5; if (top < 5) top = 5;
        let left = rect.left - ow - 10; if (left < 5) left = 5;
        overlay.style.top = top + "px"; overlay.style.left = left + "px";
    });

    // Drag
    let dragState = { isDragging: false, offsetX: 0, offsetY: 0 };
    const startDrag = (e) => {
        dragState.isDragging = true;
        const cx = e.touches ? e.touches[0].clientX : e.clientX;
        const cy = e.touches ? e.touches[0].clientY : e.clientY;
        dragState.offsetX = cx - panel.getBoundingClientRect().left;
        dragState.offsetY = cy - panel.getBoundingClientRect().top;
        panel.style.cursor = "grabbing";
        e.preventDefault();
    };
    const moveDrag = (e) => {
        if (!dragState.isDragging) return;
        const cx = e.touches ? e.touches[0].clientX : e.clientX;
        const cy = e.touches ? e.touches[0].clientY : e.clientY;
        panel.style.left = cx - dragState.offsetX + "px";
        panel.style.top = cy - dragState.offsetY + "px";
        panel.style.right = "auto"; panel.style.bottom = "auto";
        if (overlay.style.display !== "none") {
            const oh = overlay.offsetHeight; const ow = overlay.offsetWidth;
            let top = parseInt(panel.style.top);
            if (top + oh > window.innerHeight) top = window.innerHeight - oh - 5; if (top < 5) top = 5;
            let left = parseInt(panel.style.left) - ow - 10; if (left < 5) left = 5;
            overlay.style.top = top + "px"; overlay.style.left = left + "px";
        }
    };
    const stopDrag = () => { dragState.isDragging = false; panel.style.cursor = "grab"; };

    panel.addEventListener("mousedown", startDrag); panel.addEventListener("touchstart", startDrag);
    document.addEventListener("mousemove", moveDrag); document.addEventListener("touchmove", moveDrag);
    document.addEventListener("mouseup", stopDrag); document.addEventListener("touchend", stopDrag);
})();
