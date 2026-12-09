/*
 * `/work/<id>#play` and `/products/<id>#play` open the page and start its
 * first film. The Play video buttons on /work link here, so the film plays
 * on the project's own page instead of in an overlay.
 *
 * Both players are covered: the case studies' LandingVideo
 * ([data-ld-player]) and the product pages' Gallery ([data-video-player]).
 * Browsers may refuse sound without a gesture on this page, so a refused
 * start retries muted and the visitor can unmute from the player bar.
 */
export function playFromHash() {
	if (location.hash !== "#play") return;
	history.replaceState(null, "", location.pathname + location.search);

	const player =
		document.querySelector<HTMLElement>("[data-play-main]") ??
		document.querySelector<HTMLElement>("[data-ld-player], [data-video-player]");
	const video = player?.querySelector<HTMLVideoElement>("video");
	if (!player || !video) return;
	player.scrollIntoView({ block: "center" });

	if (player.hasAttribute("data-ld-player")) {
		// LandingVideo starts muted on its own once in view. A pointerdown on
		// one of its controls tells it the visitor has taken over, so scrolling
		// stops pausing it. Then play with sound, or muted if that is refused.
		player.querySelector("button")?.dispatchEvent(new PointerEvent("pointerdown"));
		video.muted = false;
		video.play().catch(() => {
			video.muted = true;
			void video.play().catch(() => {});
		});
		return;
	}

	// Gallery loads its source on the first press of its play button.
	const start = player.querySelector<HTMLButtonElement>("[data-video-play]");
	if (!start) return;
	start.click();
	setTimeout(() => {
		if (!video.paused) return;
		video.muted = true;
		if (!start.hidden) start.click();
		else void video.play().catch(() => {});
	}, 600);
}
