let isServiceReady = true;

export function markServiceNotReady(): void {
	isServiceReady = false;
}

export function markServiceReady(): void {
	isServiceReady = true;
}

export function getServiceReadiness(): boolean {
	return isServiceReady;
}
