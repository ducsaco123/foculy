
Focusly.elements = [];

//Focusly

function Focusly(options = {}) {
    this.opt = Object.assign({
            cssClass: [],
            closeMethods: ["button", "overlay", "escape"],
            destroyOnClose: true,
            footer: false,
        },
        options
    );
    this.template = document.querySelector(`#${this.opt.templateId}`);

    if (!this.template) {
        console.error(`#${this.opt.templateId} does not exist!`);
        return;
    }

    const {
        closeMethods
    } = this.opt;
    this._allowBackgroundClose = closeMethods.includes("overlay");
    this._allowButtonClose = closeMethods.includes("button");
    this._allowEscapeClose = closeMethods.includes("escape");

    this._footerButtons = [];

    this._handleEscapeKey = this._handleEscapeKey.bind(this);
}

Focusly.prototype._build = function() {
    const content = this.template.content.cloneNode(true); //sao chép các phần tử mà không sao chép các xử lý trong DOM
    //Create modal elements
    this._background = document.createElement("div");
    this._background.className = "Focusly-background";

    const container = document.createElement("div");
    container.className = "Focusly-container";

    this.opt.cssClass.forEach((className) => {
        if (typeof className === "string") {
            container.classList.add(className);
        }
    });

    if (this._allowButtonClose) {
        const closeBtn = this._createButton("&times;", "Focusly-close", () => this.close());
        container.append(closeBtn);
    }

    const modalContent = document.createElement("div");
    modalContent.className = "Focusly-content";

    //Append content and elements
    modalContent.append(content);
    container.append(modalContent);

    if (this.opt.footer) {
        this._modalFooter = document.createElement("div");
        this._modalFooter.className = "Focusly-footer";
        if (this._footerContent) {
            this._modalFooter.innerHTML = this._footerContent;
        }

        this._renderFooterContents();
        this._renderFooterButtons();
        container.append(this._modalFooter);
    }

    this._background.append(container);
    document.body.append(this._background);
};

Focusly.prototype._onTransitionEnd = function(callback) {
    this._background.ontransitionend = (e) => {
        if (e.propertyName !== "transform") return;
        if (typeof callback === "function") callback();
    };
};

Focusly.prototype.setFooterContent = function(html) {
    this._footerContent = html;
    this._renderFooterContents();
};

Focusly.prototype._renderFooterContents = function() {
    if (this._modalFooter && this._footerContent) {
        this._modalFooter.innerHTML = this._footerContent;
    }
};

Focusly.prototype.addFooterButton = function(title, cssClass, callback) {
    const button = this._createButton(title, cssClass, callback);

    this._footerButtons.push(button);
    this._renderFooterButtons();
};

Focusly.prototype._renderFooterButtons = function(){
    if (this._modalFooter) {
        this._footerButtons.forEach((button) => {
            this._modalFooter.append(button);
        });
    }
};

Focusly.prototype._createButton = function(title, cssClass, callback) {
    const button = document.createElement("button");
    button.className = cssClass;
    button.innerHTML = title;
    button.onclick = callback;
    return button;
};

Focusly.prototype.open = function() {
    Focusly.elements.push(this);
    if (!this._background) {
        this._build();
    }

    setTimeout(() => {
        this._background.classList.add("show");
    }, 0);

    //Attach event listener
    if (this._allowBackgroundClose) {
        this._background.onclick = (e) => {
            if (e.target === this._background) {
                this.close();
            }
        };
    }

    if (this._allowEscapeClose) {
        document.addEventListener("keydown", this._handleEscapeKey);
    }

    //Disable scrolling
    document.body.classList.add("no-scroll");
    document.body.style.paddingRight = this._getScrollbarWidth() + "px";

    this._onTransitionEnd(this.opt.onOpen);

    return this._background;
};

Focusly.prototype._handleEscapeKey = function(e) {
    const lastModal = Focusly.elements[Focusly.elements.length - 1];
    if (e.key === "Escape" && this === lastModal) {
        this.close();
    }
};

Focusly.prototype.close = function(destroy = this.opt.destroyOnClose) {
    Focusly.elements.pop();

    this._background.classList.remove("show");

    if (this._handleEscapeKey) {
        document.removeEventListener("keydown", this._handleEscapeKey);
    }

    this._onTransitionEnd(() => {
        if (destroy) {
            this._background.remove();
            this._background = null;
            this._modalFooter = null;
        }

        //Enable scrolling
        if (!Focusly.elements.length) {
            document.body.classList.remove("no-scroll");
            document.body.style.paddingRight = "";
        }

        if (typeof this.opt.onClose === "function") this.opt.onClose();
    });
};

Focusly.prototype.destroy = function() {
    this.close(true);
};

Focusly.prototype._getScrollbarWidth = function () {
    if (this._scrollbarWidth) return this._scrollbarWidth;

    const div = document.createElement("div");
    Object.assign(div.style, {
        overflow: "scroll",
        position: "absolute",
        top: "-9999px",
    });

    document.body.appendChild(div);

    this._scrollbarWidth = div.offsetWidth - div.clientWidth;

    document.body.removeChild(div);
    return this._scrollbarWidth;
};
