
/**
 * KaTeX Helper Module
 * -------------------
 * Pomoćni modul za prikaz matematičkih formula
 * korišćenjem KaTeX biblioteke.
 *
 * Projekat: CPU Scheduling Simulator
 */

const KaTeXRenderer = {

    /**
     * Proverava da li je KaTeX biblioteka učitana.
     */
    isAvailable() {
        return typeof window.katex !== "undefined";
    },

    /**
     * Renderuje jednu matematičku formulu.
     *
     * @param {HTMLElement} element
     * @param {string} expression
     * @param {boolean} displayMode
     */
    render(element, expression, displayMode = false) {

        if (!element || typeof expression !== "string") {
            console.warn("KaTeX: Neispravan element ili formula.");
            return false;
        }

        if (!this.isAvailable()) {
            console.error("KaTeX biblioteka nije učitana.");
            return false;
        }

        try {
            window.katex.render(expression, element, {
                displayMode,
                throwOnError: false,
                strict: "warn",
                trust: false,
                output: "htmlAndMathml"
            });

            return true;

        } catch (error) {
            console.error("KaTeX greška:", error);
            element.textContent = expression;
            return false;
        }
    },

    /**
     * Renderuje formulu i vraća HTML element.
     *
     * @param {string} expression
     * @param {boolean} displayMode
     * @returns {HTMLElement}
     */
    create(expression, displayMode = false) {

        const element = document.createElement("span");

        this.render(element, expression, displayMode);

        return element;
    },

    /**
     * Renderuje sve elemente koji imaju atribut data-katex.
     */
    renderAll(root = document) {

        if (!this.isAvailable()) {
            console.error("KaTeX biblioteka nije učitana.");
            return;
        }

        const elements = root.querySelectorAll("[data-katex]");

        elements.forEach(element => {

            const expression = element.dataset.katex;

            const displayMode =
                element.dataset.katexMode === "display";

            this.render(element, expression, displayMode);

        });
    },

    /**
     * Automatsko renderovanje formula unutar teksta.
     *
     * Podržani formati:
     * $formula$       - Inline formula
     * $$formula$$     - Formula u posebnom redu
     *
     * @param {HTMLElement} element
     */
    renderText(element) {

        if (!element || !this.isAvailable()) {
            return;
        }

        const text = element.textContent;

        if (!text) {
            return;
        }

        const regex = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;

        const fragment = document.createDocumentFragment();

        let lastIndex = 0;
        let match;

        while ((match = regex.exec(text)) !== null) {

            fragment.appendChild(
                document.createTextNode(
                    text.substring(lastIndex, match.index)
                )
            );

            const formulaElement = document.createElement("span");

            const isDisplay = match[1] !== undefined;

            const expression = isDisplay
                ? match[1]
                : match[2];

            this.render(
                formulaElement,
                expression.trim(),
                isDisplay
            );

            fragment.appendChild(formulaElement);

            lastIndex = regex.lastIndex;
        }

        fragment.appendChild(
            document.createTextNode(text.substring(lastIndex))
        );

        element.replaceChildren(fragment);
    }

};

export default KaTeXRenderer;
