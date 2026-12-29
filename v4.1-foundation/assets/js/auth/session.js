const KEY='tw.session.marker';
// Hanya penanda UI. Token autentikasi tidak disimpan di localStorage.
export function markSignedIn(){sessionStorage.setItem(KEY,'1')}
export function clearSignedIn(){sessionStorage.removeItem(KEY)}
export function hasSessionMarker(){return sessionStorage.getItem(KEY)==='1'}
