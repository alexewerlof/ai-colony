import { isObj, isStr } from "jty";

export function isMessage(obj) {
    return isObj(obj) && isStr(obj.role) && isStr(obj.content);
}

export function createMessage(role, ...content) {
    return { role, content: content.join('\n') };
}

export function system(...content) {
    return createMessage('system', ...content);
}

export function user(...content) {
    return createMessage('user', ...content);
}

export function assistant(...content) {
    return createMessage('assistant', ...content);
}
