class TerminalResume {
  constructor() {
    this.output = document.getElementById("output");
    this.input = document.getElementById("command-input");
    this.terminal = document.querySelector(".terminal");
    this.terminalContainer = document.querySelector(".terminal-container");
    this.contextMenu = document.querySelector(".context-menu");
    this.terminals = [{ input: this.input, history: [], historyIndex: -1 }];
    this.activeTerminal = 0;
    this.activeTerminalContent = null;
    this.resizing = null;

    // New properties for themes and game
    this.currentTheme = localStorage.getItem("theme") || "default";
    this.projects = [];
    this.skills = {};
    this.fileSystem = {};
    this.gameActive = false;
    this.gameHandler = null;

    // Initialize modals
    this.themeModal = document.getElementById("theme-modal");
    this.projectsModal = document.getElementById("projects-modal");
    this.skillsModal = document.getElementById("skills-modal");

    // Initialize theme selector
    this.themeToggle = document.getElementById("theme-toggle");

    this.setupEventListeners();
    this.loadProjects();
    this.loadSkills();
    this.setupFileSystem();
    this.init();
  }

  init() {
    // Apply saved theme
    this.handleThemeChange(this.currentTheme);

    // Set up modal close buttons
    document.querySelectorAll(".close-button").forEach((button) => {
      button.addEventListener("click", () => {
        this.closeModal(button.closest(".modal"));
      });
    });

    // Theme toggle
    this.themeToggle.addEventListener("click", () => {
      this.showModal(this.themeModal);
    });

    // Theme selection
    document.querySelectorAll(".theme-option").forEach((option) => {
      option.addEventListener("click", () => {
        this.handleThemeChange(option.dataset.theme);
      });
    });

    this.printWelcomeMessage();
    this.input.focus();
    this.setupContextMenu();
  }

  setupContextMenu() {
    // Handle right-click on terminal content
    this.terminalContainer.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      const terminalContent = e.target.closest(".terminal-content");
      if (terminalContent) {
        this.activeTerminalContent = terminalContent;
        this.showContextMenu(e.clientX, e.clientY);
      }
    });

    // Hide context menu on click outside
    document.addEventListener("click", () => {
      this.contextMenu.classList.remove("active");
    });

    // Handle menu item clicks
    this.contextMenu.addEventListener("click", (e) => {
      const action = e.target.dataset.action;
      if (action) {
        this.handleContextMenuAction(action);
      }
    });
  }

  showContextMenu(x, y) {
    this.contextMenu.style.left = `${x}px`;
    this.contextMenu.style.top = `${y}px`;
    this.contextMenu.classList.add("active");

    // Show/hide close option based on whether this terminal can be closed
    const closeOption = this.contextMenu.querySelector(
      '[data-action="close-split"]'
    );
    const isMainTerminal =
      this.activeTerminalContent === this.terminalContainer.firstElementChild;
    closeOption.style.display = isMainTerminal ? "none" : "block";
  }

  handleContextMenuAction(action) {
    if (!this.activeTerminalContent) return;

    switch (action) {
      case "split-h":
        this.splitTerminal("horizontal", this.activeTerminalContent);
        break;
      case "split-v":
        this.splitTerminal("vertical", this.activeTerminalContent);
        break;
      case "close-split":
        this.closeSplit(this.activeTerminalContent);
        break;
    }
    this.contextMenu.classList.remove("active");
  }

  setupEventListeners() {
    // Global click handler for terminal focus
    this.terminalContainer.addEventListener("click", (e) => {
      const terminalContent = e.target.closest(".terminal-content");
      if (terminalContent) {
        const input = terminalContent.querySelector("input");
        if (input) {
          input.focus();
          this.activeTerminal = this.terminals.findIndex(
            (t) => t.input === input
          );
        }
      }
    });

    // Global keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      // Ctrl + Shift + H for horizontal split
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "h") {
        e.preventDefault();
        const activeContent =
          this.terminals[this.activeTerminal].input.closest(
            ".terminal-content"
          );
        if (activeContent) {
          this.splitTerminal("horizontal", activeContent);
        }
      }
      // Ctrl + Shift + V for vertical split
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "v") {
        e.preventDefault();
        const activeContent =
          this.terminals[this.activeTerminal].input.closest(
            ".terminal-content"
          );
        if (activeContent) {
          this.splitTerminal("vertical", activeContent);
        }
      }
    });

    // Setup initial input handlers
    this.setupInputHandlers(this.input);
  }

  setupInputHandlers(inputElement) {
    inputElement.addEventListener("keydown", (e) => {
      const terminal = this.terminals.find((t) => t.input === inputElement);
      if (!terminal) return;

      if (e.key === "Enter") {
        this.handleCommand(inputElement);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        this.navigateHistory("up", terminal);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        this.navigateHistory("down", terminal);
      } else if (e.key === "l" && e.ctrlKey) {
        // Handle Ctrl+L (clear screen)
        e.preventDefault();
        const outputElement = inputElement
          .closest(".terminal-content")
          .querySelector("[id^='output']");
        outputElement.innerHTML = "";
        this.printWelcomeMessage(outputElement);
      } else if (e.key === "Tab") {
        // Handle Tab completion
        e.preventDefault();
        this.handleTabCompletion(inputElement);
      }
    });
  }

  handleTabCompletion(inputElement) {
    const currentInput = inputElement.value.toLowerCase().trim();
    const commands = [
      "help",
      "about",
      "skills",
      "experience",
      "education",
      "publications",
      "papers",
      "research",
      "contact",
      "clear",
      "projects",
      "skills-visual",
      "game",
      "exit-game",
      "matrix",
      "stop-matrix",
      "weather",
      "calc",
      "calculate",
      "pdf",
    ];

    // Find matching commands
    const matches = commands.filter((cmd) => cmd.startsWith(currentInput));

    if (matches.length === 1) {
      // Single match - complete the command
      inputElement.value = matches[0];
    } else if (matches.length > 1 && currentInput) {
      // Multiple matches - show possibilities
      const outputElement = inputElement
        .closest(".terminal-content")
        .querySelector("[id^='output']");

      const matchesText = `\nPossible commands:\n${matches.join("  ")}`;
      this.printToOutput(outputElement, matchesText, "info");
    }
  }

  navigateHistory(direction, terminal) {
    if (
      direction === "up" &&
      terminal.historyIndex < terminal.history.length - 1
    ) {
      terminal.historyIndex++;
    } else if (direction === "down" && terminal.historyIndex > -1) {
      terminal.historyIndex--;
    }

    if (
      terminal.historyIndex >= 0 &&
      terminal.historyIndex < terminal.history.length
    ) {
      terminal.input.value =
        terminal.history[terminal.history.length - 1 - terminal.historyIndex];
    } else {
      terminal.input.value = "";
    }
  }

  splitTerminal(direction, sourceTerminal) {
    const parentContainer = sourceTerminal.parentElement;
    const isAlreadySplit = parentContainer.children.length > 1;
    const splitClass = direction === "horizontal" ? "split-h" : "split-v";

    // If parent is not split or split in different direction, create new container
    if (!isAlreadySplit || !parentContainer.classList.contains(splitClass)) {
      const newContainer = document.createElement("div");
      newContainer.className = `terminal-container ${splitClass}`;

      // Move source terminal to new container
      sourceTerminal.parentElement.insertBefore(newContainer, sourceTerminal);
      newContainer.appendChild(sourceTerminal);

      // Create new terminal in the container
      this.createNewTerminalContent(newContainer);
    } else {
      // Add new terminal to existing split container
      this.createNewTerminalContent(parentContainer);
    }
  }

  createNewTerminalContent(container) {
    const newContent = document.createElement("div");
    newContent.className = "terminal-content";
    const timestamp = Date.now();
    newContent.innerHTML = `
      <div id="output-${timestamp}" class="terminal-output"></div>
      <div class="input-line">
        <span class="prompt">➜</span>
        <input type="text" id="command-input-${timestamp}" class="command-input" />
      </div>
    `;

    // Add resize handle if not the last element
    if (container.children.length > 0) {
      const handle = document.createElement("div");
      handle.className = `resize-handle ${
        container.classList.contains("split-h") ? "horizontal" : "vertical"
      }`;
      container.lastElementChild.appendChild(handle);
      this.setupResizeHandle(handle);
    }

    container.appendChild(newContent);

    // Setup new input
    const newInput = newContent.querySelector(".command-input");
    this.setupInputHandlers(newInput);

    // Add to terminals array
    this.terminals.push({
      input: newInput,
      history: [],
      historyIndex: -1,
    });

    // Print welcome message in new terminal
    const newOutput = newContent.querySelector(`#output-${timestamp}`);
    this.printWelcomeMessage(newOutput);

    // Focus new terminal
    newInput.focus();
    this.activeTerminal = this.terminals.length - 1;
  }

  setupResizeHandle(handle) {
    const isHorizontal = handle.classList.contains("horizontal");

    const startResize = (e) => {
      e.preventDefault();
      this.resizing = {
        handle,
        startX: e.clientX,
        startY: e.clientY,
        parentContainer: handle.closest(".terminal-container"),
        element: handle.parentElement,
        initialSize: isHorizontal
          ? handle.parentElement.offsetWidth
          : handle.parentElement.offsetHeight,
      };

      document.addEventListener("mousemove", resize);
      document.addEventListener("mouseup", stopResize);
    };

    const resize = (e) => {
      if (!this.resizing) return;

      const { parentContainer, element, startX, startY, initialSize } =
        this.resizing;
      const containerRect = parentContainer.getBoundingClientRect();

      if (isHorizontal) {
        const deltaX = e.clientX - startX;
        const newWidth = initialSize + deltaX;
        const maxWidth = containerRect.width - 150; // Leave space for other splits

        if (newWidth >= 150 && newWidth <= maxWidth) {
          const percentage = (newWidth / containerRect.width) * 100;
          element.style.flex = "none";
          element.style.width = `${percentage}%`;
        }
      } else {
        const deltaY = e.clientY - startY;
        const newHeight = initialSize + deltaY;
        const maxHeight = containerRect.height - 100;

        if (newHeight >= 100 && newHeight <= maxHeight) {
          const percentage = (newHeight / containerRect.height) * 100;
          element.style.flex = "none";
          element.style.height = `${percentage}%`;
        }
      }
    };

    const stopResize = () => {
      this.resizing = null;
      document.removeEventListener("mousemove", resize);
      document.removeEventListener("mouseup", stopResize);
    };

    handle.addEventListener("mousedown", startResize);
  }

  printToOutput(outputElement, text, className = "", useTypewriter = false) {
    if (!text) {
      outputElement.innerHTML = "";
      return Promise.resolve();
    }

    const line = document.createElement("div");
    line.className = className;

    // Ensure consistent text formatting
    line.style.whiteSpace = "pre-wrap";
    line.style.marginBottom = "0.5rem";

    outputElement.appendChild(line);

    // Force scroll to bottom
    this.scrollToBottom(outputElement.closest(".terminal-content"));

    if (useTypewriter && !text.includes("<")) {
      // For plain text, use typewriter effect
      return this.typeText(line, text, 20);
    } else if (useTypewriter && text.includes("<")) {
      // For HTML content, use HTML typewriter
      return this.typeHTML(line, text, 20);
    } else {
      // No typewriter effect
      line.textContent = text;
      return Promise.resolve();
    }
  }

  scrollToBottom(terminalContent) {
    if (!terminalContent) return;

    // Only scroll if content is actually overflowing
    if (terminalContent.scrollHeight > terminalContent.clientHeight) {
      const currentScrollTop = terminalContent.scrollTop;
      const maxScroll =
        terminalContent.scrollHeight - terminalContent.clientHeight;

      // If we're not already at the bottom, scroll
      if (currentScrollTop < maxScroll) {
        terminalContent.scrollTop = maxScroll;

        // Use requestAnimationFrame to ensure scroll happens after render
        requestAnimationFrame(() => {
          terminalContent.scrollTop = maxScroll;
        });
      }
    }
  }

  handleCommand(inputElement) {
    const terminal = this.terminals.find((t) => t.input === inputElement);
    if (!terminal) return;

    const command = inputElement.value.trim().toLowerCase();
    const outputElement = inputElement
      .closest(".terminal-content")
      .querySelector("[id^='output']");

    this.printToOutput(outputElement, `➜ ${command}`, "command");
    terminal.history.push(command);
    terminal.historyIndex = -1;
    inputElement.value = "";

    // Parse command and arguments
    const [cmd, ...args] = command.split(" ");

    // Execute command
    switch (cmd) {
      case "help":
        this.showHelp(outputElement);
        break;
      case "about":
        this.showAbout(outputElement);
        break;
      case "experience":
        this.showExperience(outputElement);
        break;
      case "education":
        this.showEducation(outputElement);
        break;
      case "publications":
      case "papers":
      case "research":
        this.showPublications(outputElement);
        break;
      case "skills":
        this.showSkills(outputElement);
        break;
      case "contact":
        this.showContact(outputElement);
        break;
      case "clear":
        outputElement.innerHTML = "";
        this.printWelcomeMessage(outputElement);
        break;
      case "projects":
        this.showProjects();
        break;
      case "skills-visual":
        this.showSkillsVisualization();
        break;
      case "game":
        this.initGame();
        break;
      case "pdf":
      case "resume":
      case "cv":
        this.generatePDF();
        break;
      case "linkedin-cover":
        this.generateLinkedInCover(outputElement);
        break;
      case "exit-game":
        this.endGame();
        this.printToOutput(outputElement, "Game exited.", "info");
        break;
      case "matrix":
        this.startMatrixEffect(outputElement);
        break;
      case "stop-matrix":
        this.stopMatrixEffect();
        this.printToOutput(outputElement, "Matrix effect stopped.", "info");
        break;
      case "weather":
        this.showWeather(args.join(" "), outputElement);
        break;
      case "calc":
      case "calculate":
        this.calculate(args.join(" "), outputElement);
        break;
      case "":
        break;
      default:
        this.printToOutput(
          outputElement,
          `Command not found: ${command}. Type 'help' for available commands.`,
          "error"
        );
    }

    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  printWelcomeMessage(outputElement = this.output) {
    const asciiArt = `██████╗  █████╗      ██╗
██╔══██╗██╔══██╗     ██║
██████╔╝███████║     ██║
██╔══██╗██╔══██║██   ██║
██║  ██║██║  ██║╚█████╔╝
╚═╝  ╚═╝╚═╝  ╚═╝ ╚════╝ `;

    const divider = "─────────────────────────────────────────────────";

    const welcome =
      this.wrapWithColor(asciiArt + "\n", "#d4843e") +
      this.wrapWithColor(divider + "\n", "#555555") +
      this.wrapWithColor(
        "           Interactive Terminal Portfolio\n",
        "#888888"
      ) +
      this.wrapWithColor(
        "    Full-Stack Software Developer | Mumbai, India\n",
        "#666666"
      ) +
      this.wrapWithColor(divider + "\n\n", "#555555") +
      this.wrapWithColor("Type ", "#666666") +
      this.wrapWithColor("'help'", "#87af87") +
      this.wrapWithColor(" to see available commands\n", "#666666") +
      this.wrapWithColor("Press ", "#666666") +
      this.wrapWithColor("'tab'", "#87af87") +
      this.wrapWithColor(" to auto-complete commands", "#666666");

    const helpDiv = document.createElement("div");
    helpDiv.innerHTML = welcome;
    outputElement.appendChild(helpDiv);
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  showHelp(outputElement = this.output) {
    const title = this.wrapWithColor("🚀 Available Commands\n\n", "#ffff00");

    const mainCommands =
      this.wrapWithColor("Main Commands:\n", "#00ffff") +
      this.wrapWithColor("• help", "#98fb98") +
      "       " +
      this.wrapWithColor("Show this help message\n", "#ffffff") +
      this.wrapWithColor("• about", "#98fb98") +
      "      " +
      this.wrapWithColor("Display my professional summary\n", "#ffffff") +
      this.wrapWithColor("• skills", "#98fb98") +
      "     " +
      this.wrapWithColor("View my technical expertise\n", "#ffffff") +
      this.wrapWithColor("• experience", "#98fb98") +
      " " +
      this.wrapWithColor("Show my work history\n", "#ffffff") +
      this.wrapWithColor("• education", "#98fb98") +
      "  " +
      this.wrapWithColor("View my educational background\n", "#ffffff") +
      this.wrapWithColor("• publications", "#98fb98") +
      " " +
      this.wrapWithColor("View published research paper in IJCRT\n", "#ffffff") +
      this.wrapWithColor("• contact", "#98fb98") +
      "    " +
      this.wrapWithColor("Get my contact information\n", "#ffffff") +
      this.wrapWithColor("• clear", "#98fb98") +
      "      " +
      this.wrapWithColor("Clear the terminal screen\n", "#ffffff");

    const utilityCommands =
      "\n" +
      this.wrapWithColor("Utility Commands:\n", "#00ffff") +
      this.wrapWithColor("• projects", "#98fb98") +
      "   " +
      this.wrapWithColor("View my project showcase\n", "#ffffff") +
      this.wrapWithColor("• skills-visual", "#98fb98") +
      " " +
      this.wrapWithColor("Show skills visualization\n", "#ffffff") +
      this.wrapWithColor("• game", "#98fb98") +
      "      " +
      this.wrapWithColor("Play a mini-game\n", "#ffffff") +
      this.wrapWithColor("• matrix", "#98fb98") +
      "    " +
      this.wrapWithColor("Start Matrix digital rain effect\n", "#ffffff") +
      this.wrapWithColor("• weather", "#98fb98") +
      "   " +
      this.wrapWithColor("Check weather for a location\n", "#ffffff") +
      this.wrapWithColor("• calc", "#98fb98") +
      "      " +
      this.wrapWithColor("Calculate mathematical expressions\n", "#ffffff") +
      this.wrapWithColor("• resume / pdf", "#98fb98") +
      " " +
      this.wrapWithColor("Download Raj's official resume PDF\n", "#ffffff") +
      this.wrapWithColor("• linkedin-cover", "#98fb98") +
      " " +
      this.wrapWithColor("Generate LinkedIn cover image\n", "#ffffff");

    const shortcuts =
      "\n" +
      this.wrapWithColor("Shortcuts:\n", "#666666") +
      this.wrapWithColor("• ", "#666666") +
      this.wrapWithColor("↑/↓", "#666666") +
      "         " +
      this.wrapWithColor("Navigate command history\n", "#444444") +
      this.wrapWithColor("• ", "#666666") +
      this.wrapWithColor("Tab", "#666666") +
      "         " +
      this.wrapWithColor("Auto-complete commands\n", "#444444") +
      this.wrapWithColor("• ", "#666666") +
      this.wrapWithColor("Ctrl+L", "#666666") +
      "      " +
      this.wrapWithColor("Clear the screen\n", "#444444") +
      this.wrapWithColor("• ", "#666666") +
      this.wrapWithColor("Ctrl+Shift+H", "#666666") +
      " " +
      this.wrapWithColor("Split horizontally\n", "#444444") +
      this.wrapWithColor("• ", "#666666") +
      this.wrapWithColor("Ctrl+Shift+V", "#666666") +
      " " +
      this.wrapWithColor("Split vertically", "#444444");

    const help = title + mainCommands + utilityCommands + shortcuts;

    const helpDiv = document.createElement("div");
    helpDiv.innerHTML = help;
    outputElement.appendChild(helpDiv);
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  showAbout(outputElement = this.output) {
    const about = `<span style="color: #ff8c00; font-weight: bold;">✨ About Me - Raj U. Yadav</span>

${this.wrapWithColor(
  "┌────────────────────────────────────────────────────────────────────────┐",
  "#ff8c00"
)}
${this.wrapWithColor("│", "#ff8c00")} ${this.wrapWithColor(
      "Full-Stack Software Developer & B.E. Graduate in Electronics & Computer",
      "#ffffff"
    )}  ${this.wrapWithColor("│", "#ff8c00")}
${this.wrapWithColor("│", "#ff8c00")} ${this.wrapWithColor(
      "Science from Shree L. R. Tiwari College of Engineering (Mumbai Univ).  ",
      "#ffffff"
    )}  ${this.wrapWithColor("│", "#ff8c00")}
${this.wrapWithColor(
  "└────────────────────────────────────────────────────────────────────────┘",
  "#ff8c00"
)}

${this.wrapWithColor("⚡ Experience", "#ff8c00")}
${this.wrapWithColor(
  "   4+ Internships & freelance builds: RESTful APIs, Shopify Liquid storefronts,",
  "#ffffff"
)}
${this.wrapWithColor(
  "   headless e-commerce (React decoupled), Laravel MVC, and AI vision integrations.",
  "#ffffff"
)}

${this.wrapWithColor("⚡ Core Stack", "#ff8c00")}
${this.wrapWithColor(
  "   React, Next.js, Node.js, Express.js, Laravel, PHP, Python, Tailwind CSS,",
  "#ffffff"
)}
${this.wrapWithColor(
  "   MySQL, MongoDB, PostgreSQL, Razorpay, and Google Gemini Vision API.",
  "#ffffff"
)}

${this.wrapWithColor("⚡ Proven Impact", "#ff8c00")}
${this.wrapWithColor(
  "   Shipped production NGO platform with Razorpay donations, real-estate AI",
  "#ffffff"
)}
${this.wrapWithColor(
  "   document processor, restaurant ordering system, and AI plastic classifier.",
  "#ffffff"
)}

${this.wrapWithColor(
  "╭────────────────────────────────────────────────────────────────────────╮",
  "#ff8c00"
)}
${this.wrapWithColor("│", "#ff8c00")} ${this.wrapWithColor(
      "Open to Full-Stack Software Engineering Roles! Let's connect! 🚀       ",
      "#ffffff"
    )}  ${this.wrapWithColor("│", "#ff8c00")}
${this.wrapWithColor(
  "╰────────────────────────────────────────────────────────────────────────╯",
  "#ff8c00"
)}`;

    const aboutDiv = document.createElement("div");
    aboutDiv.innerHTML = about;
    outputElement.appendChild(aboutDiv);
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  // Helper method to wrap text with color
  wrapWithColor(text, color) {
    return `<span style="color: ${color}">${text}</span>`;
  }

  // Typewriter effect for terminal outputs
  typeText(element, text, speed = 30) {
    if (!element || !text) return Promise.resolve();

    return new Promise((resolve) => {
      let index = 0;
      element.textContent = "";
      element.style.display = "inline-block";

      const interval = setInterval(() => {
        if (index < text.length) {
          element.textContent += text.charAt(index);
          index++;
        } else {
          clearInterval(interval);
          resolve();
        }
      }, speed);
    });
  }

  // Apply typewriter effect to HTML content
  async typeHTML(element, html, speed = 30) {
    if (!element || !html) return Promise.resolve();

    // Create a temporary div to hold the HTML
    const temp = document.createElement("div");
    temp.innerHTML = html;

    // Get text nodes and elements in order
    const walker = document.createTreeWalker(
      temp,
      NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
      null,
      false
    );

    const nodes = [];
    let currentNode;
    while ((currentNode = walker.nextNode())) {
      nodes.push(currentNode);
    }

    // Clear the target element
    element.innerHTML = "";

    // Process each node
    for (const node of nodes) {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
        const span = document.createElement("span");
        element.appendChild(span);
        await this.typeText(span, node.textContent, speed);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const clone = node.cloneNode(false);
        element.appendChild(clone);

        // If this is a style or has no children, just add it as is
        if (node.tagName === "STYLE" || !node.hasChildNodes()) {
          clone.innerHTML = node.innerHTML;
        }
      }
    }

    return Promise.resolve();
  }

  showExperience(outputElement = this.output) {
    const experience = `<span style="color: #ffff00; font-weight: bold;">💼 Professional Work Experience</span>

<span style="color: #00ffff;">CLOCK SOFTWARE | Software Developer Intern</span>
${this.wrapWithColor("Jan 2026 – Apr 2026 | Mumbai, Maharashtra", "#ffffff")}
${this.wrapWithColor("Headless E-commerce, Shopify Engineering & RESTful API Infrastructure", "#98fb98")}

• ${this.wrapWithColor("Headless Commerce Architecture", "#ffa07a")} - ${this.wrapWithColor(
      "Architected ShopatBMS headless e-commerce with decoupled React frontend and commerce backend.",
      "#ffffff"
    )}
• ${this.wrapWithColor("RESTful API Engineering", "#ffa07a")} - ${this.wrapWithColor(
      "Engineered production-grade RESTful APIs integrated across client-facing web and mobile applications.",
      "#ffffff"
    )}
• ${this.wrapWithColor("Shopify Storefronts", "#ffa07a")} - ${this.wrapWithColor(
      "Developed and customized Shopify storefronts using Liquid templating, custom sections, and theme architecture.",
      "#ffffff"
    )}
• ${this.wrapWithColor("Apple IAP Webhook APIs", "#ffa07a")} - ${this.wrapWithColor(
      "Built webhook-driven APIs for Apple In-App Purchase to synchronize subscription and payment updates.",
      "#ffffff"
    )}
• ${this.wrapWithColor("Retailer Tier Management", "#ffa07a")} - ${this.wrapWithColor(
      "Implemented retailer tier management (Gold, Silver, Platinum) within the order management system.",
      "#ffffff"
    )}

${this.wrapWithColor("Tech Stack:", "#00ffff")} ${this.wrapWithColor(
      "React, Shopify Liquid, Node.js, Express.js, REST APIs, Webhooks, JavaScript ES6+, HTML5/CSS3",
      "#87cefa"
    )}

<span style="color: #00ffff;">INDEPENDENT | Freelance Web Developer & Brand Consultant</span>
${this.wrapWithColor("2024 – Present | Multiple Clients, Mumbai", "#ffffff")}
${this.wrapWithColor("Production Web Applications, Brand Identity & Growth Systems", "#98fb98")}

• ${this.wrapWithColor("PCube Foundation NGO Platform", "#ffa07a")} - ${this.wrapWithColor(
      "Built and deployed full NGO website (React + Vite + Tailwind CSS v4 + Razorpay) live on Vercel.",
      "#ffffff"
    )}
• ${this.wrapWithColor("SportzVista Sports Platform", "#ffa07a")} - ${this.wrapWithColor(
      "Designed complete brand identity system, component library, and full website build specification.",
      "#ffffff"
    )}
• ${this.wrapWithColor("Brand Strategy & Playbook", "#ffa07a")} - ${this.wrapWithColor(
      "Prepared website architecture, Meta Ads structure, and client growth playbook for Mumbai luxury brand.",
      "#ffffff"
    )}

${this.wrapWithColor("Tech Stack:", "#00ffff")} ${this.wrapWithColor(
      "React, Vite, Tailwind CSS v4, Framer Motion, Razorpay API, EmailJS, Figma, Vercel",
      "#87cefa"
    )}

<span style="color: #00ffff;">PING DIGITAL BROADCAST | Campus Ambassador Intern (Google Gemini AI Trials)</span>
${this.wrapWithColor("Aug 2025 – Dec 2025 | Mumbai, Maharashtra", "#ffffff")}

• ${this.wrapWithColor("AI Adoption Campaigns", "#ffa07a")} - ${this.wrapWithColor(
      "Drove campus-wide adoption of Google Gemini AI through workshops, onboarding sessions, and peer outreach.",
      "#ffffff"
    )}
• ${this.wrapWithColor("Technical Engagement", "#ffa07a")} - ${this.wrapWithColor(
      "Guided student developers in exploring Gemini API use cases, prompt workflows, and multimodal applications.",
      "#ffffff"
    )}

<span style="color: #00ffff;">SHREE AGT MULTIMEDIA | Software Developer Intern</span>
${this.wrapWithColor("Feb 2025 – Apr 2025 | Bhayandar, Mumbai", "#ffffff")}

• ${this.wrapWithColor("Real-Estate Platform UI & Backend", "#ffa07a")} - ${this.wrapWithColor(
      "Built the UI and developed PHP/Laravel MVC backend modules for builder & contractor property listings.",
      "#ffffff"
    )}
• ${this.wrapWithColor("AI Document Processing API", "#ffa07a")} - ${this.wrapWithColor(
      "Integrated AI document processing API to extract brochure specs and auto-fill BHK and property attributes.",
      "#ffffff"
    )}
• ${this.wrapWithColor("Database Optimization", "#ffa07a")} - ${this.wrapWithColor(
      "Managed local MySQL database environment via XAMPP, contributed to schema debugging and query optimization.",
      "#ffffff"
    )}

${this.wrapWithColor("Tech Stack:", "#00ffff")} ${this.wrapWithColor(
      "PHP, Laravel, MySQL, XAMPP, AI Document Processing APIs, JavaScript, Bootstrap",
      "#87cefa"
    )}

<span style="color: #00ffff;">ROBOKART PVT. LTD. | Technology Trainer Intern</span>
${this.wrapWithColor("Dec 2024 – Jan 2025 | Mumbai, Maharashtra", "#ffffff")}

• ${this.wrapWithColor("IoT & Embedded Training", "#ffa07a")} - ${this.wrapWithColor(
      "Trained students in Arduino Uno, ESP8266, IoT sensors, AR/VR, and smart home automation builds.",
      "#ffffff"
    )}

<span style="color: #00ffff;">INTER-COLLEGE INTERNSHIP | VLSI Design Intern</span>
${this.wrapWithColor("Jun 2024 – Aug 2024 | Mumbai, Maharashtra", "#ffffff")}

• ${this.wrapWithColor("Digital Circuit Simulation", "#ffa07a")} - ${this.wrapWithColor(
      "Designed digital circuits, performed logic/timing simulations, and analyzed hardware layouts.",
      "#ffffff"
    )}`;

    const experienceDiv = document.createElement("div");
    experienceDiv.innerHTML = experience;
    outputElement.appendChild(experienceDiv);
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  showEducation(outputElement = this.output) {
    const education = `<span style="color: #ff8c00; font-weight: bold;">🎓 Educational Background</span>

${this.wrapWithColor(
  "┌────────────────────────────────────────────────────────────────────────┐",
  "#ff8c00"
)}
${this.wrapWithColor("│", "#ff8c00")}${this.wrapWithColor(
      " Bachelor of Engineering - Electronics & Computer Science (Completed) ",
      "#ffffff"
    )}${this.wrapWithColor("│", "#ff8c00")}
${this.wrapWithColor(
  "└────────────────────────────────────────────────────────────────────────┘",
  "#ff8c00"
)}

${this.wrapWithColor("🏛️ Institution:", "#ff8c00")} ${this.wrapWithColor(
      "Shree L. R. Tiwari College of Engineering (Mumbai University)",
      "#ffffff"
    )}
${this.wrapWithColor("📅 Duration:", "#ff8c00")}    ${this.wrapWithColor(
      "Nov 2022 – Jun 2026 (Completed / Graduated)",
      "#ffffff"
    )}
${this.wrapWithColor("📍 Location:", "#ff8c00")}    ${this.wrapWithColor(
      "Mumbai, Maharashtra, India",
      "#ffffff"
    )}

${this.wrapWithColor("🏆 Certifications & Achievements:", "#ff8c00")}
• ${this.wrapWithColor("IIT Bombay NEC Top 50 National Finalist", "#98fb98")} (National Entrepreneurship Challenge 2024)
• ${this.wrapWithColor("Code Unnati – Emerging Technologies (Advanced Certificate)", "#98fb98")} (SAP CSR / Edunet, ID: CU25.15773)
• ${this.wrapWithColor("Python Programming Certification", "#98fb98")} (2024)

${this.wrapWithColor("🎖️ Leadership Positions:", "#ff8c00")}
• ${this.wrapWithColor("Operational Co-Head", "#ffa07a")} – Entrepreneur Cell, SLRTCE (2023 – Present)
• ${this.wrapWithColor("Operational Head", "#ffa07a")} – Cyber Security Club, SLRTCE (May 2023 – Apr 2024)
• ${this.wrapWithColor("Active Member", "#ffa07a")} – AI/ML Club, SLRTCE (Sept 2023 – Present)`;

    const educationDiv = document.createElement("div");
    educationDiv.innerHTML = education;
    outputElement.appendChild(educationDiv);
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  showSkills(outputElement = this.output) {
    const skills = `<span style="color: #ffff00; font-weight: bold;">🛠️ Technical Skills & Competencies</span>

${this.wrapWithColor("Frontend Technologies:", "#00ffff")}
• ReactJS, Next.js, Tailwind CSS v4, Framer Motion, Shopify Liquid, Responsive Design, HTML5, CSS3

${this.wrapWithColor("Backend & APIs:", "#00ffff")}
• Node.js, Express.js, Laravel, PHP MVC, RESTful APIs, Webhook Pipelines, Prisma ORM

${this.wrapWithColor("Languages:", "#00ffff")}
• JavaScript (ES6+), PHP, Python, SQL, C++, C, HTML5, CSS3

${this.wrapWithColor("Databases:", "#00ffff")}
• MySQL, MongoDB, PostgreSQL, SQLite, Prisma ORM

${this.wrapWithColor("Integrations & AI:", "#00ffff")}
• Google Gemini Vision API, Razorpay Payment Gateway, EmailJS, Shopify APIs, OpenCV, Apple IAP Webhooks

${this.wrapWithColor("Tools & DevOps:", "#00ffff")}
• Git, GitHub, Vercel, Docker, XAMPP, Figma, Postman, VS Code, Chrome DevTools

${this.wrapWithColor("Core Concepts:", "#00ffff")}
• Data Structures & Algorithms, Object-Oriented Programming (OOP), MVC Architecture, Headless Commerce, Web Deployment`;

    const skillsDiv = document.createElement("div");
    skillsDiv.innerHTML = skills;
    outputElement.appendChild(skillsDiv);
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  showPublications(outputElement = this.output) {
    const publications = `<span style="color: #ffff00; font-weight: bold;">📜 Research & Publications</span>

<span style="color: #00ffff; font-weight: bold;">EduSpace: A Web-Based Classroom Rental Management Platform for Optimized Educational Infrastructure Utilization</span>
${this.wrapWithColor("International Journal of Creative Research Thoughts (IJCRT) | Published: April 2026", "#98fb98")}
${this.wrapWithColor("Paper ID: IJCRT2604579 | ISSN: 2320-2882 | Peer-Reviewed Journal", "#87cefa")}

${this.wrapWithColor("👥 Authors:", "#ffa07a")} Sushant Sunil Kandwal, Hariom R. Shukla, Rohit R. Singh, ${this.wrapWithColor("Raj U. Yadav", "#ffff00")} (Raj Umashankar Yadav)

${this.wrapWithColor("📄 Abstract & Overview:", "#00ffff")}
EduSpace is a web-based classroom rental and management platform designed to improve educational infrastructure utilization through digital classroom discovery, availability management, booking workflows and centralized administration. The project was documented and published as a research paper in the International Journal of Creative Research Thoughts (IJCRT).

${this.wrapWithColor("🔗 Access & Links:", "#00ffff")}
• ${this.wrapWithColor("Read Research Paper (PDF):", "#ffa07a")} <a href="https://ijcrt.org/papers/IJCRT2604579.pdf" target="_blank" rel="noopener noreferrer" style="color: #98fb98; text-decoration: underline;">https://ijcrt.org/papers/IJCRT2604579.pdf</a>
• ${this.wrapWithColor("Live EduSpace Web App:", "#ffa07a")} <a href="https://edu-space-3tqw.vercel.app/" target="_blank" rel="noopener noreferrer" style="color: #66d9ef; text-decoration: underline;">https://edu-space-3tqw.vercel.app/</a>
• ${this.wrapWithColor("GitHub Repository:", "#ffa07a")} <a href="https://github.com/rajuyadav03/edu_space" target="_blank" rel="noopener noreferrer" style="color: #ffd93d; text-decoration: underline;">https://github.com/rajuyadav03/edu_space</a>`;

    const pubDiv = document.createElement("div");
    pubDiv.innerHTML = publications;
    outputElement.appendChild(pubDiv);
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  showContact(outputElement = this.output) {
    const contact = `<span style="color: #ff8c00; font-weight: bold;">📫 Contact Information - Raj U. Yadav</span>

${this.wrapWithColor("┌────────────────────────────────────────────────────────┐", "#ff8c00")}
${this.wrapWithColor("│", "#ff8c00")} ${this.wrapWithColor(
      "Let's connect and build high-performance software!    ",
      "#ffffff"
    )} ${this.wrapWithColor("│", "#ff8c00")}
${this.wrapWithColor("└────────────────────────────────────────────────────────┘", "#ff8c00")}

${this.wrapWithColor("✉", "#ff8c00")}  ${this.wrapWithColor(
      "Email:",
      "#ff8c00"
    )}    ${this.wrapWithColor(
      '<a href="mailto:rajyu2003@gmail.com" style="color: #66d9ef; text-decoration: underline;">rajyu2003@gmail.com</a>',
      "#ffffff"
    )}

${this.wrapWithColor("📱", "#ff8c00")}  ${this.wrapWithColor(
      "Phone:",
      "#ff8c00"
    )}    ${this.wrapWithColor(
      '<a href="tel:+919326515826" style="color: #ffd93d; text-decoration: none;">+91 93265 15826</a>',
      "#ffffff"
    )}

${this.wrapWithColor("💼", "#ff8c00")}  ${this.wrapWithColor(
      "LinkedIn:",
      "#ff8c00"
    )} ${this.wrapWithColor(
      '<a href="https://www.linkedin.com/in/rrajuyadav" target="_blank" rel="noopener noreferrer" style="color: #66d9ef; text-decoration: underline;">linkedin.com/in/rrajuyadav</a>',
      "#ffffff"
    )}

${this.wrapWithColor("⚡", "#ff8c00")}  ${this.wrapWithColor(
      "GitHub:",
      "#ff8c00"
    )}   ${this.wrapWithColor(
      '<a href="https://github.com/rajuyadav03" target="_blank" rel="noopener noreferrer" style="color: #66d9ef; text-decoration: underline;">github.com/rajuyadav03</a>',
      "#ffffff"
    )}

${this.wrapWithColor("📍", "#ff8c00")}  ${this.wrapWithColor(
      "Location:",
      "#ff8c00"
    )} ${this.wrapWithColor(
      'Mumbai, Maharashtra, India',
      "#ffffff"
    )}

${this.wrapWithColor("╭────────────────────────────────────────────────────────╮", "#ff8c00")}
${this.wrapWithColor("│", "#ff8c00")} ${this.wrapWithColor(
      "Available for Full-Stack Developer Roles & Collaborations",
      "#ffffff"
    )} ${this.wrapWithColor("│", "#ff8c00")}
${this.wrapWithColor("╰────────────────────────────────────────────────────────╯", "#ff8c00")}`;

    const contactDiv = document.createElement("div");
    contactDiv.innerHTML = contact;
    outputElement.appendChild(contactDiv);
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  closeSplit(terminalContent) {
    const container = terminalContent.parentElement;
    const input = terminalContent.querySelector("input");

    // Remove from terminals array
    const terminalIndex = this.terminals.findIndex((t) => t.input === input);
    if (terminalIndex > -1) {
      this.terminals.splice(terminalIndex, 1);
    }

    // Remove the terminal content
    terminalContent.remove();

    // If container is empty or has only one child, move remaining content up
    if (
      container.children.length <= 1 &&
      container !== this.terminalContainer
    ) {
      if (container.children.length === 1) {
        const remainingContent = container.firstElementChild;
        container.parentElement.insertBefore(remainingContent, container);
      }
      container.remove();
    }

    // Focus the previous terminal
    if (this.terminals.length > 0) {
      const newActiveIndex = Math.min(terminalIndex, this.terminals.length - 1);
      this.terminals[newActiveIndex].input.focus();
      this.activeTerminal = newActiveIndex;
    }
  }

  loadProjects() {
    this.projects = [
      {
        title: "PCube NGO",
        description: "Production NGO platform featuring live Razorpay donation checkout, EmailJS contact inquiries, and animated React UI.",
        image: "image/raj-yadav.jpeg",
        technologies: ["React", "Vite", "Tailwind CSS v4", "Framer Motion", "Razorpay", "EmailJS"],
        demo: "https://pcube-rho.vercel.app/",
        repo: "https://github.com/rajuyadav03/Pcube",
      },
      {
        title: "ECSSA Department Website",
        description: "Official departmental portal for Shree LR Tiwari College of Engineering with event management, notices, and secure auth.",
        image: "image/raj-yadav.jpeg",
        technologies: ["MongoDB", "Express.js", "React", "Node.js", "JWT Auth", "Tailwind CSS"],
        demo: "https://ecssa-website.vercel.app/",
        repo: "https://github.com/rajuyadav03/ECSSA-WEBSITE",
      },
      {
        title: "EduSpace",
        description: "Rental marketplace connecting schools and colleges with teachers to book classrooms, labs, and halls during holidays.",
        image: "image/raj-yadav.jpeg",
        technologies: ["React", "Vite", "Modern CSS", "REST APIs", "Vercel"],
        demo: "https://edu-space-3tqw.vercel.app/",
        repo: "https://github.com/rajuyadav03/edu_space",
      },
      {
        title: "Insight ERP",
        description: "Full-stack enterprise resource planning platform featuring multi-role authentication, workforce management, and analytics dashboards.",
        image: "image/raj-yadav.jpeg",
        technologies: ["React", "Node.js", "Express.js", "Database", "JWT Auth", "Tailwind CSS"],
        demo: "https://erp-xi-eight-30.vercel.app/login",
        repo: "https://github.com/rajuyadav03/ERP",
      },
      {
        title: "MediCare Platform",
        description: "Comprehensive health management and doctor appointment scheduling portal with real-time specialist booking pipelines.",
        image: "image/raj-yadav.jpeg",
        technologies: ["React", "Node.js", "Express.js", "MongoDB", "REST APIs", "Tailwind CSS"],
        demo: "https://medicare-project-gold.vercel.app/",
        repo: "https://github.com/rajuyadav03/medicare-project",
      },
      {
        title: "Red Dragon Restaurant Platform",
        description: "Full-stack restaurant operations platform supporting table-based QR ordering, takeout workflows, and real-time item availability manager.",
        image: "image/raj-yadav.jpeg",
        technologies: ["React", "Node.js", "Express.js", "MySQL", "REST APIs", "CSS3"],
        demo: "https://red-dragon-delta.vercel.app/",
        repo: "https://github.com/rajuyadav03/red-dragon",
      },
      {
        title: "SportzVista Sports Platform",
        description: "Modern sports foundation web platform and digital identity system for athletic program showcases, trial signups, and athlete portfolios.",
        image: "image/raj-yadav.jpeg",
        technologies: ["React", "Vite", "Tailwind CSS", "REST APIs", "Figma"],
        demo: "https://sports-pvt.vercel.app/",
        repo: "https://github.com/rajuyadav03/sports-pvt",
      },
      {
        title: "Vaidik Niramay",
        description: "Ayurvedic wellness and healthcare platform featuring herbal medicine cataloging, dynamic wellness consultations, and dosage schedules.",
        image: "image/raj-yadav.jpeg",
        technologies: ["React", "Node.js", "Express.js", "MongoDB", "Tailwind CSS", "REST APIs"],
        demo: null,
        repo: null,
        status: "Working On It · Coming Soon"
      },
      {
        title: "DilUzn",
        description: "Interactive full-stack multimedia digital platform for creative portfolios, rich visual showcases, and interactive audio/visual storytelling.",
        image: "image/raj-yadav.jpeg",
        technologies: ["React", "Vite", "Node.js", "Express.js", "Modern CSS", "Cloudinary"],
        demo: null,
        repo: null,
        status: "Working On It · Coming Soon"
      },
      {
        title: "AI Medical Report Translator",
        description: "Intelligent healthcare AI platform using Google Gemini Vision API and NLP to simplify complex diagnostic reports for patients.",
        image: "image/raj-yadav.jpeg",
        technologies: ["Python", "Gemini Vision API", "OCR", "NLP", "React", "FastAPI"],
        demo: null,
        repo: null,
        status: "Working On It · Coming Soon"
      },
      {
        title: "Video AI",
        description: "Computer vision and deep learning framework for real-time video analytics, object classification, motion detection, and indexing.",
        image: "image/raj-yadav.jpeg",
        technologies: ["Python", "OpenCV", "Computer Vision", "PyTorch", "Video Analytics"],
        demo: null,
        repo: null,
        status: "In Development · Coming Soon"
      },
      {
        title: "CuraMind",
        description: "AI-driven mental health support platform with empathetic conversational assistance, sentiment trend analytics, and mood tracking.",
        image: "image/raj-yadav.jpeg",
        technologies: ["React", "Python", "NLP Engine", "Node.js", "MongoDB", "Tailwind CSS"],
        demo: null,
        repo: null,
        status: "In Development · Coming Soon"
      },
      {
        title: "QR Code Generator",
        description: "Interactive client-side custom QR code generator with real-time styling, custom logo embedding, and high-resolution export formats.",
        image: "image/raj-yadav.jpeg",
        technologies: ["JavaScript (ES6+)", "Canvas API", "Tailwind CSS", "SVG Export", "Vite"],
        demo: "https://qr-code-gen-iota-roan.vercel.app/",
        repo: "https://github.com/rajuyadav03/qr-code-gen",
      },
      {
        title: "VitalPulse (Desktop App)",
        description: "Cross-platform desktop application for continuous vital metrics tracking, biometric charts, and health pattern analysis.",
        image: "image/raj-yadav.jpeg",
        technologies: ["Python", "Electron", "Data Viz", "SQLite", "Biometrics"],
        demo: null,
        isDesktop: true,
        repo: "https://github.com/rajuyadav03/vitalpulse",
      },
      {
        title: "FocusWall (Desktop App)",
        description: "Native desktop productivity powerhouse featuring Pomodoro interval workflows, distraction-blocking rules, and weekly focus analytics.",
        image: "image/raj-yadav.jpeg",
        technologies: ["Electron", "JavaScript", "Node.js", "Desktop API", "Pomodoro"],
        demo: null,
        isDesktop: true,
        repo: null,
        status: "In Development · Coming Soon"
      }
    ];
  }

  loadSkills() {
    this.skills = {
      Frontend: {
        "ReactJS / Next.js": 94,
        "Tailwind CSS v4": 96,
        "Shopify Liquid": 88,
        "Framer Motion": 88,
        "HTML5 / CSS3 / Responsive UI": 98,
      },
      Backend: {
        "Node.js / Express.js": 92,
        "Laravel / PHP MVC": 90,
        "REST API Architecture": 95,
        "Webhooks & Payment Integrations": 90,
      },
      Databases: {
        "MySQL": 92,
        "MongoDB": 90,
        "PostgreSQL": 85,
        "Prisma ORM": 86,
      },
      "AI & Integrations": {
        "Google Gemini Vision API": 92,
        "Razorpay Gateway": 95,
        "EmailJS": 92,
        "OpenCV / Computer Vision": 82,
      },
      Languages: {
        "JavaScript (ES6+)": 96,
        "Python": 92,
        "PHP": 90,
        "SQL": 92,
        "C++ / C": 84,
      }
    };
  }

  setupFileSystem() {
    this.fileSystem = {
      resume: {
        type: "directory",
        contents: {
          "profile.txt": { type: "file", content: "Raj U. Yadav | Full-Stack Software Developer | Mumbai, Maharashtra" },
          "education.txt": { type: "file", content: "Bachelor of Engineering in Electronics & Computer Science | Shree L. R. Tiwari College of Engineering (Mumbai University) | 2022 - 2026 (Completed)" },
          "skills.md": { type: "file", content: "# Technical Skills\n- Frontend: ReactJS, Next.js, Tailwind CSS v4, Shopify Liquid, Framer Motion\n- Backend: Node.js, Express.js, Laravel, PHP MVC, REST APIs\n- Databases: MySQL, MongoDB, PostgreSQL, SQLite, Prisma\n- AI: Google Gemini Vision API, OpenCV\n- Integrations: Razorpay, EmailJS, Apple IAP" },
          projects: {
            type: "directory",
            contents: {
              "pcube-ngo.md": { type: "file", content: "PCube NGO Platform: NGO Platform & Razorpay Payments (React, Vite, Tailwind CSS v4)" },
              "ecssa-website.md": { type: "file", content: "ECSSA Official Website: Academic Council Portal (React, Node, Express, MongoDB)" },
              "eduspace.md": { type: "file", content: "EduSpace: Space Rental Platform for Schools & Teachers (React, Vite, REST APIs)" },
              "insight-erp.md": { type: "file", content: "Insight ERP System: Enterprise Resource Planning (React, Node, Express, JWT)" },
              "medicare.md": { type: "file", content: "MediCare: Doctor Appointment & Healthcare Management Portal (React, Node, MongoDB)" },
              "red-dragon.md": { type: "file", content: "Red Dragon Restaurant Platform: QR Table Ordering & Admin (React, Node, MySQL)" },
              "sportzvista.md": { type: "file", content: "SportzVista: Sports Foundation & Brand Identity Platform (React, Vite, Tailwind)" },
              "vaidik-niramay.md": { type: "file", content: "Vaidik Niramay: Ayurvedic Healthcare & Wellness Platform (Status: Working On It)" },
              "diluzn.md": { type: "file", content: "DilUzn: Creative Digital Experiences & Multimedia Platform (Status: Working On It)" },
              "ai-medical-report.md": { type: "file", content: "AI Medical Report Translator: Vision & NLP-Powered Explainer (Status: Working On It)" },
              "video-ai.md": { type: "file", content: "Video AI: Computer Vision & Real-Time Video Analytics Engine (Status: In Development)" },
              "curamind.md": { type: "file", content: "CuraMind: AI Mental Health Companion & Mood Analytics (Status: In Development)" },
              "qr-code-gen.md": { type: "file", content: "QR Code Generator: Interactive Custom QR Exporter (JavaScript, Canvas API)" },
              "vitalpulse.md": { type: "file", content: "VitalPulse: Biometric & Vital Metrics Desktop System (Python, SQLite, Desktop Native)" },
              "focuswall.md": { type: "file", content: "FocusWall: Deep Work Productivity Desktop App (Status: In Development)" },
            },
          },
        },
      },
    };
  }

  // Theme handling
  handleThemeChange(theme) {
    this.terminal.className = `terminal theme-${theme}`;
    localStorage.setItem("theme", theme);
    this.currentTheme = theme;
    this.closeModal(this.themeModal);
  }

  // Modal handling
  showModal(modal) {
    modal.classList.add("active");
  }

  closeModal(modal) {
    modal.classList.remove("active");
  }

  // Projects showcase
  showProjects() {
    const container = this.projectsModal.querySelector(".projects-container");
    container.innerHTML = this.projects
      .map(
        (project) => `
      <div class="project-card">
        <img src="${project.image}" alt="${
          project.title
        }" class="project-image">
        <div class="project-details">
          <h3 class="project-title">${project.title}</h3>
          <p class="project-description">${project.description}</p>
          <div class="project-tech">
            ${project.technologies
              .map(
                (tech) => `
              <span class="tech-tag">${tech}</span>
            `
              )
              .join("")}
          </div>
          <div class="project-links">
            ${
              project.demo
                ? `<a href="${project.demo}" class="project-link" target="_blank" rel="noopener noreferrer">
                    <i class="fas fa-external-link-alt"></i> Live Demo
                  </a>`
                : `<span class="project-link" style="opacity: 0.85; cursor: default;">
                    <i class="fas fa-desktop"></i> Desktop App
                  </span>`
            }
            <a href="${project.repo}" class="project-link" target="_blank" rel="noopener noreferrer">
              <i class="fab fa-github"></i> GitHub Repo
            </a>
          </div>
        </div>
      </div>
    `
      )
      .join("");
    this.showModal(this.projectsModal);
  }

  // Skills visualization
  showSkillsVisualization() {
    const container = this.skillsModal.querySelector(".skills-container");
    container.innerHTML = Object.entries(this.skills)
      .map(
        ([category, skills]) => `
      <div class="skill-category">
        <h3 class="skill-category-title">${category}</h3>
        <div class="skill-bars">
          ${Object.entries(skills)
            .map(
              ([skill, level]) => `
            <div class="skill-item">
              <div class="skill-info">
                <span class="skill-name">${skill}</span>
                <span class="skill-level">${level}%</span>
              </div>
              <div class="skill-progress">
                <div class="skill-progress-bar" style="width: ${level}%"></div>
              </div>
            </div>
          `
            )
            .join("")}
        </div>
      </div>
    `
      )
      .join("");
    this.showModal(this.skillsModal);
  }

  // File explorer
  navigateFileSystem(path) {
    const parts = path.split("/").filter(Boolean);
    let current = this.fileSystem;
    for (const part of parts) {
      if (current.type !== "directory" || !current.contents[part]) {
        return null;
      }
      current = current.contents[part];
    }
    return current;
  }

  // PDF Generation / Resume Download
  async generatePDF() {
    const outputElement = this.terminals[this.activeTerminal].input
      .closest(".terminal-content")
      .querySelector("[id^='output']");
    this.printToOutput(outputElement, "Preparing Raj_Yadav_Resume.pdf...", "info");
    
    setTimeout(() => {
      const link = document.createElement("a");
      link.href = "Raj_Yadav_Resume.pdf";
      link.download = "Raj_Yadav_Resume.pdf";
      link.target = "_blank";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      this.printToOutput(
        outputElement,
        "✔ Download initiated for Raj_Yadav_Resume.pdf!",
        "success"
      );
    }, 400);
  }

  // Mini-game - Snake game with p5.js
  initGame() {
    // Clean up any existing game
    this.endGame();

    // Start new game
    this.gameActive = true;

    const outputElement = this.terminals[this.activeTerminal].input
      .closest(".terminal-content")
      .querySelector("[id^='output']");

    const gameContainer = document.createElement("div");
    gameContainer.className = "game-container";
    gameContainer.id = "snake-game-container";
    gameContainer.innerHTML = `
      <div class="game-instructions">
        <p>Snake Game: Use arrow keys to move.</p>
        <p>Press P to pause, SPACE to restart, ESC to exit.</p>
      </div>
      <div id="snake-game-score">Score: 0</div>
      <div id="snake-game-canvas"></div>
    `;

    outputElement.appendChild(gameContainer);

    // Initialize p5.js snake game
    this.initSnakeGame();

    // Scroll to make sure game is visible
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  endGame() {
    if (!this.gameActive) return;

    this.gameActive = false;

    // Remove event listener if it exists
    if (this.gameHandler) {
      document.removeEventListener("keydown", this.gameHandler);
      this.gameHandler = null;
    }

    // Remove p5.js instance if it exists
    if (this.p5Instance) {
      this.p5Instance.remove();
      this.p5Instance = null;
    }

    // Remove game container if it exists
    const gameContainer = document.getElementById("snake-game-container");
    if (gameContainer) {
      gameContainer.remove();
    }
  }

  initSnakeGame() {
    const sketch = (p) => {
      // Game variables
      const gridSize = 20;
      const canvasWidth = 400;
      const canvasHeight = 300;
      let snake = [];
      let food;
      let direction = { x: 1, y: 0 };
      let nextDirection = { x: 1, y: 0 };
      let score = 0;
      let gameOver = false;
      let frameRate = 10;
      let isPaused = false;

      p.setup = () => {
        const canvas = p.createCanvas(canvasWidth, canvasHeight);
        canvas.parent("snake-game-canvas");
        p.frameRate(frameRate);
        resetGame();
      };

      p.draw = () => {
        p.background(0);

        if (isPaused) {
          drawGrid();
          p.fill(255);
          p.textSize(24);
          p.textAlign(p.CENTER, p.CENTER);
          p.text("PAUSED", canvasWidth / 2, canvasHeight / 2);
          p.textSize(16);
          p.text("Press P to resume", canvasWidth / 2, canvasHeight / 2 + 30);
          return;
        }

        if (gameOver) {
          drawGrid();
          p.fill(255, 0, 0);
          p.textSize(24);
          p.textAlign(p.CENTER, p.CENTER);
          p.text("Game Over!", canvasWidth / 2, canvasHeight / 2 - 20);
          p.textSize(16);
          p.text(`Score: ${score}`, canvasWidth / 2, canvasHeight / 2 + 20);
          p.text(
            "Press SPACE to restart",
            canvasWidth / 2,
            canvasHeight / 2 + 50
          );
          return;
        }

        // Update game state
        direction = nextDirection;
        moveSnake();
        checkCollision();
        checkFood();

        // Draw game
        drawGrid();
        drawSnake();
        drawFood();
        updateScore();
      };

      p.keyPressed = () => {
        if (p.keyCode === 80) {
          // P key for pause
          isPaused = !isPaused;
          return false;
        }

        if (isPaused) return false;

        if (p.keyCode === p.UP_ARROW && direction.y !== 1) {
          nextDirection = { x: 0, y: -1 };
        } else if (p.keyCode === p.DOWN_ARROW && direction.y !== -1) {
          nextDirection = { x: 0, y: 1 };
        } else if (p.keyCode === p.LEFT_ARROW && direction.x !== 1) {
          nextDirection = { x: -1, y: 0 };
        } else if (p.keyCode === p.RIGHT_ARROW && direction.x !== -1) {
          nextDirection = { x: 1, y: 0 };
        } else if (p.keyCode === 32 && gameOver) {
          // SPACE to restart
          resetGame();
        } else if (p.keyCode === 27) {
          // ESC to exit
          this.endGame();
        }

        // Prevent default behavior for arrow keys
        if (
          [
            p.UP_ARROW,
            p.DOWN_ARROW,
            p.LEFT_ARROW,
            p.RIGHT_ARROW,
            32,
            27,
            80,
          ].includes(p.keyCode)
        ) {
          return false;
        }
      };

      function resetGame() {
        snake = [
          { x: 5, y: 5 },
          { x: 4, y: 5 },
          { x: 3, y: 5 },
        ];
        direction = { x: 1, y: 0 };
        nextDirection = { x: 1, y: 0 };
        score = 0;
        gameOver = false;
        placeFood();
        updateScore();
      }

      function moveSnake() {
        // Create new head
        const head = {
          x: snake[0].x + direction.x,
          y: snake[0].y + direction.y,
        };

        // Wrap around edges
        if (head.x < 0) head.x = Math.floor(canvasWidth / gridSize) - 1;
        if (head.x >= canvasWidth / gridSize) head.x = 0;
        if (head.y < 0) head.y = Math.floor(canvasHeight / gridSize) - 1;
        if (head.y >= canvasHeight / gridSize) head.y = 0;

        // Add new head to beginning of snake
        snake.unshift(head);

        // Remove tail unless food was eaten
        if (head.x !== food.x || head.y !== food.y) {
          snake.pop();
        } else {
          placeFood();
          score += 10;
          // Increase speed slightly with each food
          if (frameRate < 20) {
            frameRate += 0.5;
            p.frameRate(frameRate);
          }
        }
      }

      function checkCollision() {
        // Check if snake collides with itself
        const head = snake[0];
        for (let i = 1; i < snake.length; i++) {
          if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver = true;
            return;
          }
        }
      }

      function checkFood() {
        const head = snake[0];
        if (head.x === food.x && head.y === food.y) {
          placeFood();
          score += 10;
        }
      }

      function placeFood() {
        // Find a position for food that's not occupied by the snake
        let validPosition = false;
        while (!validPosition) {
          food = {
            x: Math.floor(p.random(canvasWidth / gridSize)),
            y: Math.floor(p.random(canvasHeight / gridSize)),
          };

          validPosition = true;
          // Check if food is on snake
          for (const segment of snake) {
            if (segment.x === food.x && segment.y === food.y) {
              validPosition = false;
              break;
            }
          }
        }
      }

      function drawSnake() {
        p.noStroke();

        // Draw snake body
        for (let i = 1; i < snake.length; i++) {
          p.fill(0, 255, 0); // Green body
          p.rect(
            snake[i].x * gridSize,
            snake[i].y * gridSize,
            gridSize - 2,
            gridSize - 2,
            4
          );
        }

        // Draw snake head
        p.fill(0, 200, 0); // Darker green head
        p.rect(
          snake[0].x * gridSize,
          snake[0].y * gridSize,
          gridSize - 2,
          gridSize - 2,
          6
        );
      }

      function drawFood() {
        p.fill(255, 0, 0); // Red food
        p.ellipse(
          food.x * gridSize + gridSize / 2,
          food.y * gridSize + gridSize / 2,
          gridSize * 0.8,
          gridSize * 0.8
        );
      }

      function drawGrid() {
        p.stroke(30);
        p.strokeWeight(0.5);

        // Draw vertical lines
        for (let x = 0; x <= canvasWidth; x += gridSize) {
          p.line(x, 0, x, canvasHeight);
        }

        // Draw horizontal lines
        for (let y = 0; y <= canvasHeight; y += gridSize) {
          p.line(0, y, canvasWidth, y);
        }
      }

      function updateScore() {
        const scoreElement = document.getElementById("snake-game-score");
        if (scoreElement) {
          scoreElement.textContent = `Score: ${score}`;
        }
      }
    };

    // Create new p5 instance
    this.p5Instance = new p5(sketch);
  }

  // Matrix rain effect
  startMatrixEffect(outputElement) {
    // Stop any existing matrix effect
    this.stopMatrixEffect();

    // Create canvas for matrix effect
    const matrixContainer = document.createElement("div");
    matrixContainer.className = "matrix-container";
    matrixContainer.id = "matrix-container";

    const canvas = document.createElement("canvas");
    canvas.id = "matrix-canvas";
    matrixContainer.appendChild(canvas);

    const instructions = document.createElement("div");
    instructions.className = "matrix-instructions";
    instructions.textContent = "Type 'stop-matrix' to exit";
    matrixContainer.appendChild(instructions);

    outputElement.appendChild(matrixContainer);

    // Set up canvas
    const ctx = canvas.getContext("2d");
    canvas.width = matrixContainer.offsetWidth;
    canvas.height = 300;

    // Matrix characters
    const characters =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$+-*/=%\"'#&_(),.;:?!\\|{}<>[]^~";
    const columns = Math.floor(canvas.width / 20);
    const drops = [];

    // Initialize drops
    for (let i = 0; i < columns; i++) {
      drops[i] = Math.floor(Math.random() * -20);
    }

    // Matrix green color in current theme
    const getMatrixColor = () => {
      const themeColors = {
        default: "#00ff00",
        dracula: "#50fa7b",
        solarized: "#859900",
        nord: "#a3be8c",
      };
      return themeColors[this.currentTheme] || "#00ff00";
    };

    // Draw matrix effect
    const drawMatrix = () => {
      // Semi-transparent black to create fade effect
      ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = getMatrixColor();
      ctx.font = "15px monospace";

      for (let i = 0; i < drops.length; i++) {
        // Random character
        const char = characters[Math.floor(Math.random() * characters.length)];

        // Draw character
        ctx.fillText(char, i * 20, drops[i] * 20);

        // Move drop down
        if (drops[i] * 20 > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }

        drops[i]++;
      }
    };

    // Start animation
    this.matrixInterval = setInterval(drawMatrix, 50);
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  stopMatrixEffect() {
    if (this.matrixInterval) {
      clearInterval(this.matrixInterval);
      this.matrixInterval = null;
    }

    const matrixContainer = document.getElementById("matrix-container");
    if (matrixContainer) {
      matrixContainer.remove();
    }
  }

  // Weather command
  async showWeather(location, outputElement) {
    if (!location) {
      this.printToOutput(
        outputElement,
        "Please specify a location. Usage: weather [city name]",
        "error"
      );
      return;
    }

    this.printToOutput(
      outputElement,
      `Fetching weather for ${location}...`,
      "info"
    );

    try {
      // Using OpenWeatherMap API
      const apiKey = "4331a27995f4c5b5e8d1eab1ed3d88b4"; // Free API key with limited usage
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        location
      )}&appid=${apiKey}&units=metric`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Error: ${response.status} - ${response.statusText}`);
      }

      const data = await response.json();

      // Format weather data
      const weatherHTML = `<div class="weather-container">
        <div class="weather-header">
          <span style="color: #ffff00; font-weight: bold;">🌤️ Weather for ${
            data.name
          }, ${data.sys.country}</span>
        </div>
        <div class="weather-body">
          <div class="weather-main">
            <span style="font-size: 2rem; color: #ffffff;">${Math.round(
              data.main.temp
            )}°C</span>
            <span style="color: #cccccc;">${data.weather[0].main}</span>
          </div>
          <div class="weather-details">
            <div><span style="color: #87cefa;">Feels like:</span> ${Math.round(
              data.main.feels_like
            )}°C</div>
            <div><span style="color: #87cefa;">Humidity:</span> ${
              data.main.humidity
            }%</div>
            <div><span style="color: #87cefa;">Wind:</span> ${Math.round(
              data.wind.speed * 3.6
            )} km/h</div>
          </div>
        </div>
      </div>`;

      this.printToOutput(outputElement, weatherHTML, "");
    } catch (error) {
      this.printToOutput(
        outputElement,
        `Failed to fetch weather data: ${error.message}`,
        "error"
      );
    }
  }

  // Calculator command
  calculate(expression, outputElement) {
    if (!expression) {
      this.printToOutput(
        outputElement,
        "Please enter a mathematical expression. Usage: calc [expression]",
        "error"
      );
      return;
    }

    try {
      // Sanitize the expression to prevent code injection
      // Only allow numbers, basic operators, parentheses, and some math functions
      const sanitizedExpression = expression.replace(/[^0-9+\-*/().%\s]/g, "");

      // Evaluate the expression
      const result = eval(sanitizedExpression);

      if (isNaN(result) || !isFinite(result)) {
        throw new Error("Invalid result");
      }

      // Format the result
      const formattedResult =
        typeof result === "number" && !Number.isInteger(result)
          ? result.toFixed(4).replace(/\.?0+$/, "")
          : result.toString();

      const calculationHTML = `<div class="calculation">
        <div class="calculation-expression">${this.wrapWithColor(
          expression,
          "#87cefa"
        )}</div>
        <div class="calculation-result">${this.wrapWithColor(
          "= " + formattedResult,
          "#98fb98"
        )}</div>
      </div>`;

      this.printToOutput(outputElement, calculationHTML, "");
    } catch (error) {
      this.printToOutput(
        outputElement,
        `Error: Could not evaluate the expression. Make sure it's a valid mathematical expression.`,
        "error"
      );
    }
  }

  // LinkedIn Cover Generator
  generateLinkedInCover(outputElement) {
    // Create container for the LinkedIn cover
    const coverContainer = document.createElement("div");
    coverContainer.className = "linkedin-cover-container";
    coverContainer.style.width = "100%";
    coverContainer.style.height = "300px";
    coverContainer.style.position = "relative";
    coverContainer.style.overflow = "hidden";
    coverContainer.style.borderRadius = "8px";
    coverContainer.style.marginTop = "10px";
    coverContainer.style.marginBottom = "20px";
    coverContainer.style.boxShadow = "0 10px 30px rgba(0,0,0,0.4)";
    coverContainer.style.border = "1px solid rgba(255,255,255,0.1)";

    // Create terminal-like background
    const background = document.createElement("div");
    background.style.position = "absolute";
    background.style.top = "0";
    background.style.left = "0";
    background.style.width = "100%";
    background.style.height = "100%";
    background.style.backgroundColor = "#1e1e2e";
    background.style.zIndex = "1";
    coverContainer.appendChild(background);

    // Add terminal header
    const terminalHeader = document.createElement("div");
    terminalHeader.style.position = "absolute";
    terminalHeader.style.top = "0";
    terminalHeader.style.left = "0";
    terminalHeader.style.width = "100%";
    terminalHeader.style.height = "30px";
    terminalHeader.style.backgroundColor = "#282a36";
    terminalHeader.style.borderBottom = "1px solid rgba(255,255,255,0.1)";
    terminalHeader.style.display = "flex";
    terminalHeader.style.alignItems = "center";
    terminalHeader.style.padding = "0 10px";
    terminalHeader.style.zIndex = "2";

    // Add terminal buttons
    const buttonsContainer = document.createElement("div");
    buttonsContainer.style.display = "flex";
    buttonsContainer.style.gap = "6px";

    const colors = ["#ff5f56", "#ffbd2e", "#27c93f"];
    colors.forEach((color) => {
      const button = document.createElement("div");
      button.style.width = "12px";
      button.style.height = "12px";
      button.style.borderRadius = "50%";
      button.style.backgroundColor = color;
      buttonsContainer.appendChild(button);
    });

    terminalHeader.appendChild(buttonsContainer);

    // Add terminal title
    const terminalTitle = document.createElement("div");
    terminalTitle.textContent = "raj@yadav: ~/interactive-portfolio";
    terminalTitle.style.color = "#f8f8f2";
    terminalTitle.style.fontSize = "12px";
    terminalTitle.style.fontFamily = "'Fira Code', monospace";
    terminalTitle.style.margin = "0 auto";
    terminalHeader.appendChild(terminalTitle);

    coverContainer.appendChild(terminalHeader);

    // Add terminal content
    const terminalContent = document.createElement("div");
    terminalContent.style.position = "absolute";
    terminalContent.style.top = "30px";
    terminalContent.style.left = "0";
    terminalContent.style.width = "100%";
    terminalContent.style.height = "calc(100% - 30px)";
    terminalContent.style.padding = "15px";
    terminalContent.style.boxSizing = "border-box";
    terminalContent.style.zIndex = "2";
    terminalContent.style.overflow = "hidden";
    coverContainer.appendChild(terminalContent);

    // Add ASCII art
    const asciiArt = document.createElement("pre");
    asciiArt.style.color = "#d4843e";
    asciiArt.style.margin = "0";
    asciiArt.style.fontSize = "10px";
    asciiArt.style.fontFamily = "'Fira Code', monospace";
    asciiArt.style.lineHeight = "1";
    asciiArt.innerHTML = `██████╗  █████╗      ██╗
██╔══██╗██╔══██╗     ██║
██████╔╝███████║     ██║
██╔══██╗██╔══██║██   ██║
██║  ██║██║  ██║╚█████╔╝
╚═╝  ╚═╝╚═╝  ╚═╝ ╚════╝ `;
    terminalContent.appendChild(asciiArt);

    // Add divider
    const divider = document.createElement("div");
    divider.style.width = "100%";
    divider.style.height = "1px";
    divider.style.backgroundColor = "#555555";
    divider.style.margin = "8px 0";
    terminalContent.appendChild(divider);

    // Add subtitle
    const subtitle = document.createElement("div");
    subtitle.textContent = "Interactive Terminal Resume";
    subtitle.style.color = "#888888";
    subtitle.style.fontSize = "12px";
    subtitle.style.fontFamily = "'Fira Code', monospace";
    subtitle.style.textAlign = "center";
    subtitle.style.marginBottom = "5px";
    terminalContent.appendChild(subtitle);

    // Add role
    const role = document.createElement("div");
    role.textContent = "Full-Stack Software Developer • Mumbai, India";
    role.style.color = "#666666";
    role.style.fontSize = "10px";
    role.style.fontFamily = "'Fira Code', monospace";
    role.style.textAlign = "center";
    role.style.marginBottom = "10px";
    terminalContent.appendChild(role);

    // Add another divider
    const divider2 = document.createElement("div");
    divider2.style.width = "100%";
    divider2.style.height = "1px";
    divider2.style.backgroundColor = "#555555";
    divider2.style.margin = "8px 0";
    terminalContent.appendChild(divider2);

    // Add command prompt
    const promptContainer = document.createElement("div");
    promptContainer.style.display = "flex";
    promptContainer.style.alignItems = "center";
    promptContainer.style.marginTop = "10px";

    const prompt = document.createElement("span");
    prompt.textContent = "➜";
    prompt.style.color = "#87af87";
    prompt.style.marginRight = "8px";
    prompt.style.fontSize = "14px";
    promptContainer.appendChild(prompt);

    const command = document.createElement("span");
    command.textContent = "help";
    command.style.color = "#f8f8f2";
    command.style.fontFamily = "'Fira Code', monospace";
    command.style.fontSize = "14px";
    promptContainer.appendChild(command);

    terminalContent.appendChild(promptContainer);

    // Add command output preview
    const commandOutput = document.createElement("div");
    commandOutput.style.marginTop = "10px";

    // Create a mini help menu
    const helpTitle = document.createElement("div");
    helpTitle.textContent = "🚀 Available Commands";
    helpTitle.style.color = "#ffff00";
    helpTitle.style.fontSize = "12px";
    helpTitle.style.fontWeight = "bold";
    helpTitle.style.marginBottom = "8px";
    commandOutput.appendChild(helpTitle);

    // Add main commands category
    const mainCmdTitle = document.createElement("div");
    mainCmdTitle.textContent = "Main Commands:";
    mainCmdTitle.style.color = "#00ffff";
    mainCmdTitle.style.fontSize = "10px";
    mainCmdTitle.style.marginBottom = "4px";
    commandOutput.appendChild(mainCmdTitle);

    // Add some sample main commands
    const mainCommands = [
      { cmd: "about", desc: "Display professional summary" },
      { cmd: "skills", desc: "View technical expertise" },
      { cmd: "experience", desc: "Show work history" },
    ];

    mainCommands.forEach((item) => {
      const cmdLine = document.createElement("div");
      cmdLine.style.display = "flex";
      cmdLine.style.fontSize = "10px";
      cmdLine.style.marginBottom = "4px";

      const cmdName = document.createElement("span");
      cmdName.textContent = "• " + item.cmd;
      cmdName.style.color = "#98fb98";
      cmdName.style.width = "80px";
      cmdLine.appendChild(cmdName);

      const cmdDesc = document.createElement("span");
      cmdDesc.textContent = item.desc;
      cmdDesc.style.color = "#ffffff";
      cmdLine.appendChild(cmdDesc);

      commandOutput.appendChild(cmdLine);
    });

    // Add utility commands category
    const utilityCmdTitle = document.createElement("div");
    utilityCmdTitle.textContent = "Utility Commands:";
    utilityCmdTitle.style.color = "#00ffff";
    utilityCmdTitle.style.fontSize = "10px";
    utilityCmdTitle.style.marginTop = "8px";
    utilityCmdTitle.style.marginBottom = "4px";
    commandOutput.appendChild(utilityCmdTitle);

    // Add some sample utility commands
    const utilityCommands = [
      { cmd: "game", desc: "Play a mini-game" },
      { cmd: "matrix", desc: "Start Matrix effect" },
    ];

    utilityCommands.forEach((item) => {
      const cmdLine = document.createElement("div");
      cmdLine.style.display = "flex";
      cmdLine.style.fontSize = "10px";
      cmdLine.style.marginBottom = "4px";

      const cmdName = document.createElement("span");
      cmdName.textContent = "• " + item.cmd;
      cmdName.style.color = "#98fb98";
      cmdName.style.width = "80px";
      cmdLine.appendChild(cmdName);

      const cmdDesc = document.createElement("span");
      cmdDesc.textContent = item.desc;
      cmdDesc.style.color = "#ffffff";
      cmdLine.appendChild(cmdDesc);

      commandOutput.appendChild(cmdLine);
    });

    terminalContent.appendChild(commandOutput);

    // Add URL at the bottom
    const urlContainer = document.createElement("div");
    urlContainer.style.position = "absolute";
    urlContainer.style.bottom = "10px";
    urlContainer.style.left = "0";
    urlContainer.style.width = "100%";
    urlContainer.style.textAlign = "center";

    const url = document.createElement("div");
    url.textContent = "github.com/rajuyadav03";
    url.style.color = "#87cefa";
    url.style.fontSize = "12px";
    url.style.fontFamily = "'Fira Code', monospace";
    urlContainer.appendChild(url);

    terminalContent.appendChild(urlContainer);

    // Add screenshot instructions
    const instructions = document.createElement("div");
    instructions.innerHTML = "";
    instructions.style.position = "absolute";
    instructions.style.bottom = "10px";
    instructions.style.right = "10px";
    instructions.style.color = "#ffffff";
    instructions.style.opacity = "0.7";
    instructions.style.fontSize = "10px";
    instructions.style.zIndex = "3";
    coverContainer.appendChild(instructions);

    // Append the cover to the output
    outputElement.appendChild(coverContainer);

    // Scroll to make sure the cover is visible
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }
}

new TerminalResume();
