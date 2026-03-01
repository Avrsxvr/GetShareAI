export interface Redaction {
    original: string;
    type: string;
}

export class PrivacyScrubber {
    // A simple dictionary for identifying common sensitive structures
    // Real world implementations would use comprehensive NLP/Regex
    private patterns = [
        { type: 'EMAIL', regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g },
        { type: 'PHONE', regex: /\b\+?[0-9]{1,3}?[-.\s]?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}\b/g },
        { type: 'API_KEY', regex: /(?:sk-[a-zA-Z0-9]{48}|Bearer\s[a-zA-Z0-9-._~+/]+=*)/g }
    ];

    public scrub(text: string): { scrubbedText: string, foundKeys: string[], redactions: Redaction[] } {
        let scrubbedText = text;
        const foundKeys: string[] = [];
        const redactions: Redaction[] = [];

        for (const { type, regex } of this.patterns) {
            const matches = text.match(regex);
            if (matches) {
                matches.forEach(match => {
                    if (!foundKeys.includes(type)) foundKeys.push(type);
                    // Avoid duplicate redaction entries for the same string
                    if (!redactions.find(r => r.original === match)) {
                        redactions.push({ original: match, type });
                    }
                    // Mask the sensitive data
                    scrubbedText = scrubbedText.replace(match, `[REDACTED_${type}]`);
                });
            }
        }

        return { scrubbedText, foundKeys, redactions };
    }
}
