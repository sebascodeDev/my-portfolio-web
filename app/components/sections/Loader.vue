<script setup>
const loader = document.getElementById("loader");
const duracionMinima = 2200; // un poco más que la animación (ms)
const inicio = performance.now();

const ocultar = () => {
    const restante = Math.max(0, duracionMinima - (performance.now() - inicio));
    setTimeout(() => loader?.classList.add("oculto"), restante);
};

if (document.readyState === "complete") {
    ocultar();
} else {
    window.addEventListener("load", ocultar);
}
</script>

<template>
    <div id="loader" class="loader">
        <div class="logo"></div>
    </div>
</template>

<style scoped>
.loader {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: grid;
    place-items: center;
    background: #0a0a0a;
    transition: opacity 0.6s ease, visibility 0.6s;
}

.loader.oculto {
    opacity: 0;
    visibility: hidden;
}

.logo {
    width: min(50vw, 280px);
    aspect-ratio: 300 / 100;
    /* usa la proporción de tu viewBox */

    /* mitad blanca + mitad gris tenue, al doble de ancho */
    background: linear-gradient(90deg,
            #fff 0 50%,
            rgba(255, 255, 255, 0.12) 50% 100%);
    background-size: 200% 100%;
    background-position: 100% 0;

    -webkit-mask: url("/monograma_001.svg") center / contain no-repeat;
    mask: url("/monograma_001.svg") center / contain no-repeat;

    animation: pintar 2s ease-in-out forwards;
}

@keyframes pintar {
    to {
        background-position: 0 0;
    }
}
</style>
