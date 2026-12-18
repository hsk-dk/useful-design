// Optional script for apps that want it (D36): toast() and confirmDialog() for the u-toast and u-dialog classes.
// No dependencies, no framework, nothing runs on import (safe to import during server rendering).
// Danish labels by default; pass your own for English (D30).

const LEAVE_FALLBACK_MS = 400; // removes a toast even if animationend never fires (animations off)

function leave(el) {
	if (el.classList.contains('u-toast--leaving')) return;
	el.classList.add('u-toast--leaving');
	const remove = () => el.remove();
	el.addEventListener('animationend', remove, { once: true });
	setTimeout(remove, LEAVE_FALLBACK_MS);
}

function el(tag, className, text) {
	const e = document.createElement(tag);
	if (className) e.className = className;
	if (text) e.textContent = text;
	if (tag === 'button') e.type = 'button';
	return e;
}

/**
 * A short confirmation with at most one action (D16). Without an action it goes after `duration` ms, never while
 * pointer or focus is on it; with one it stays until used, closed or replaced (WCAG 2.2.1). Recipe: README.
 * @param {string} message
 * @param {{ action?: string, onAction?: () => void, duration?: number, closeLabel?: string }} [options]
 */
export function toast(message, { action, onAction, duration = 5000, closeLabel = 'Luk' } = {}) {
	let region = document.querySelector('.u-toast-region');
	const fresh = !region;
	if (fresh) {
		region = el('div', 'u-toast-region');
		region.setAttribute('role', 'status');
		region.setAttribute('aria-live', 'polite');
		document.body.append(region);
	}
	region.querySelectorAll('.u-toast:not(.u-toast--leaving)').forEach(leave);

	const t = el('div', 'u-toast');
	t.append(el('span', 'u-toast__message', message));

	let timer;
	const close = () => { clearTimeout(timer); leave(t); };
	if (action) {
		const act = el('button', 'u-toast__action', action);
		act.addEventListener('click', () => { close(); onAction?.(); });
		t.append(act);
	}
	const x = el('button', 'u-toast__action u-toast__close', '×');
	x.setAttribute('aria-label', closeLabel);
	x.addEventListener('click', close);
	t.append(x);

	if (!action) {
		const start = () => { clearTimeout(timer); timer = setTimeout(close, duration); };
		const stop = () => clearTimeout(timer);
		t.addEventListener('pointerenter', stop);
		t.addEventListener('pointerleave', start);
		t.addEventListener('focusin', stop);
		t.addEventListener('focusout', start);
		start();
	}
	if (fresh) setTimeout(() => region.append(t), 100);
	else region.append(t);
	return { close };
}

/**
 * Asks before an action that cannot be undone (D34). True when the user chose the action; Annuller and Escape give false.
 * Pass options, or your own <dialog class="u-dialog"> whose action button has value="ok".
 * @param {HTMLDialogElement | { title: string, body?: string, confirm: string, cancel?: string, danger?: boolean }} what
 * @returns {Promise<boolean>}
 */
export function confirmDialog(what) {
	const own = typeof HTMLDialogElement !== 'undefined' && what instanceof HTMLDialogElement;
	const dialog = own ? what : build(what);
	return new Promise((resolve) => {
		dialog.returnValue = '';
		dialog.addEventListener('close', () => {
			resolve(dialog.returnValue === 'ok');
			if (!own) dialog.remove();
		}, { once: true });
		dialog.showModal();
	});
}

let count = 0;
function build({ title, body, confirm, cancel = 'Annuller', danger = false }) {
	const id = `u-dialog-${++count}`;
	const dialog = el('dialog', 'u-dialog');
	dialog.setAttribute('aria-labelledby', `${id}-t`);
	const form = el('form');
	form.method = 'dialog';
	const h = el('h2', 'u-dialog__title', title);
	h.id = `${id}-t`;
	form.append(h);
	if (body) {
		const p = el('p', 'u-dialog__body', body);
		p.id = `${id}-b`;
		dialog.setAttribute('aria-describedby', p.id);
		form.append(p);
	}
	const actions = el('div', 'u-dialog__actions');
	const no = el('button', 'u-btn u-btn--secondary', cancel);
	const yes = el('button', `u-btn ${danger ? 'u-btn--danger' : 'u-btn--primary'}`, confirm);
	// Submit buttons: the form closes the dialog and sets returnValue to the button's value.
	no.type = yes.type = 'submit';
	no.value = 'cancel';
	no.autofocus = true;
	yes.value = 'ok';
	actions.append(no, yes);
	form.append(actions);
	dialog.append(form);
	document.body.append(dialog);
	return dialog;
}
