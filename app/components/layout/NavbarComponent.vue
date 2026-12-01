<script setup lang="ts">

const isMenuOpen = ref(false)
const { openModal } = useConsultoriaModal()

const links = [
    { label: 'Servicios', href: '#servicios', id: "01" },
    { label: 'Proyectos', href: '#proyectos', id: "02" },
]

const toggleMenu = () => {
    isMenuOpen.value = !isMenuOpen.value
}

watch(isMenuOpen, (isOpen) => {
    if (import.meta.client) {
        document.body.style.overflow = isOpen ? 'hidden' : ''
    }
})

const closeMenu = () => {
    isMenuOpen.value = false
}

const openQuoteRequest = () => {
    closeMenu()
    openModal()
}


</script>


<template>
    <nav
        class="fixed top-0 w-full z-50 bg-white/70 dark:bg-dark-bg/70 backdrop-blur-md border-b
        border-blue-gray-muted/20 p-[var(--navbar-padding)] flex justify-between items-center">

        <UiLogoSV />
        <ul
            class="hidden md:flex gap-6 text-navy-primary font-body dark:text-blue-gray-muted text-sm md:text-base font-medium">
            <li class="hover:text-orange-accent" v-for="link in links" :key="link.label">
                <a :href="link.href">{{ link.label }}</a>
            </li>
        </ul>

        <div class="hidden md:flex items-center gap-4">
            <UiAppButton label="Contáctame" variant="primary" @click="openQuoteRequest" />
            <UiToggleTheme />
        </div>

        <button @click="toggleMenu"
            class="md:hidden w-11 h-11 rounded-lg bg-navy-primary/10 dark:bg-white/5 flex items-center justify-center text-navy-primary dark:text-white pointer-events-auto dark:hover:bg-white/20 hover:bg-navy-primary/20 transition-colors duration-200 active:bg-navy-primary/30 dark:active:bg-white/30"
            :aria-label="isMenuOpen ? 'Cerrar menú' : 'Abrir menú'" :aria-expanded="isMenuOpen">
            <Icon aria-hidden="true" :name="isMenuOpen ? 'lucide:x' : 'lucide:menu'" class="w-7 h-7" />
        </button>


    </nav>

    <transition enter-active-class="transition-all duration-300 ease-out" enter-from-class="opacity-0 translate-x-full"
        enter-to-class="opacity-100 translate-x-0" leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="opacity-100 translate-x-0" leave-to-class="opacity-0 translate-x-full">
        <div v-if="isMenuOpen"
            class="fixed inset-0 z-40 flex h-dvh flex-col bg-white/70 backdrop-blur-md dark:bg-dark-bg/70 md:hidden">
            <!-- Links: ocupa todo el alto disponible -->
            <ul
                class="flex flex-1 flex-col justify-center gap-6 overflow-y-auto p-[var(--navbar-padding)] font-body text-2xl font-bold text-navy-primary dark:text-navy-light">
                <li v-for="link in links" :key="link.label"
                    class="group flex items-center gap-3 hover:text-orange-accent active:text-orange-accent transition-colors duration-200">
                    <span class="text-sm text-blue-gray-muted group-hover:text-orange-accent group-active:text-orange-accent transition-colors duration-200">
                        {{ link.id }}
                    </span>
                    <a :href="link.href">{{ link.label }}</a>
                </li>
            </ul>

            <!-- Footer: botones, email y redes -->
            <div class="shrink-0 space-y-3 border-t border-blue-gray-muted/20 p-[var(--navbar-padding)]">
                <button type="button" @click="openQuoteRequest"
                    class="block rounded-xl bg-orange-accent py-4 text-center text-base font-semibold text-white hover:bg-orange-accent/80 active:bg-orange-accent/80 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-accent">
                    Consultoría Gratuita
                </button>
                <div class="flex items-center justify-between pt-2">
                    <div class="flex gap-2">
                        <a href="https://github.com/sebascodeDev" aria-label="GitHub" target="_blank" rel="noopener noreferrer"
                            class="flex h-11 w-11 items-center justify-center rounded-lg bg-navy-primary/10 dark:bg-white/5 text-navy-primary dark:text-white hover:bg-navy-primary/20 dark:hover:bg-white/20 active:bg-navy-primary/30 dark:active:bg-white/30 transition-colors">
                            <Icon aria-hidden="true" name="bi:github" class="h-4 w-4" />
                        </a>
                        <a href="https://www.linkedin.com/in/svalarezodev/" aria-label="LinkedIn" target="_blank" rel="noopener noreferrer"
                            class="flex h-11 w-11 items-center justify-center rounded-lg bg-navy-primary/10 dark:bg-white/5 text-navy-primary dark:text-white hover:bg-navy-primary/20 dark:hover:bg-white/20 active:bg-navy-primary/30 dark:active:bg-white/30 transition-colors">
                            <Icon aria-hidden="true" name="bi:linkedin" class="h-4 w-4" />
                        </a>
                        <a href="https://twitter.com/svalarezoDev" aria-label="X (Twitter)" target="_blank" rel="noopener noreferrer"
                            class="flex h-11 w-11 items-center justify-center rounded-lg bg-navy-primary/10 dark:bg-white/5 text-navy-primary dark:text-white hover:bg-navy-primary/20 dark:hover:bg-white/20 active:bg-navy-primary/30 dark:active:bg-white/30 transition-colors">
                            <Icon aria-hidden="true" name="bi:twitter-x" class="h-4 w-4" />
                        </a>
                    </div>
                    <UiToggleTheme />                   
                </div>
            </div>
        </div>
    </transition>
</template>