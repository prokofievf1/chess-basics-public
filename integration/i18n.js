(() => {
    const renderTranslations = entries => Object.fromEntries(Object.entries(entries).map(([key,message]) => {
        if (!/%(?:\d+\$)?[sd]/.test(message)) return [key,message];
        const fragments = args => {
            const result = [];
            const placeholders = /%(?:(\d+)\$)?[sd]/g;
            let position = 0, sequential = 0;
            for (const match of message.matchAll(placeholders)) {
                if (position < match.index) result.push(message.slice(position,match.index));
                result.push(args[match[1] ? Number(match[1])-1 : sequential++] ?? '');
                position = match.index + match[0].length;
            }
            if (position < message.length) result.push(message.slice(position));
            return result;
        };
        return [key,Object.assign((...args)=>fragments(args).join(''),{asArray:(...args)=>fragments(args)})];
    }));
    globalThis.i18n = Object.fromEntries(Object.entries(learnMessages).map(([group,messages])=>[group,renderTranslations(messages)]));
})();
