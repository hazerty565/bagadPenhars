<script lang="ts">
	import { page } from '$app/state';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const origin = $derived(page.url.origin);
	const canonical = $derived(`${origin}/${data.lang}/media`);
</script>

<svelte:head>
	<title>Médias — Bagad Penhars</title>
	<link rel="canonical" href={canonical} />
</svelte:head>

<section class="bg-ivoire pb-12 pt-14 sm:pb-16 sm:pt-16 lg:pt-20">
	<div class="container-page">
		<div class="max-w-3xl text-center py-20">
			<h1 class="font-serif text-4xl leading-tight text-marine sm:text-5xl">
				Médias
			</h1>
			<p class="mt-6 max-w-2xl mx-auto text-base leading-relaxed text-ink/75 sm:text-lg">
				La galerie publique sera disponible lorsque les albums seront publiés sur Cloudflare R2.
			</p>
		</div>
	</div>
</section>

<section class="bg-white py-14 sm:py-20">
	<div class="container-page">
		<div class="max-w-3xl">
			<div class="border border-marine/10 rounded-lg p-8 text-center">
				<p class="text-marine font-medium">Aucun album publié pour le moment.</p>
				<p class="mt-3 text-sm text-ardoise">
					Revenez bientôt pour découvrir les photos du bagad.
				</p>
			</div>
		</div>
	</div>
</section>
