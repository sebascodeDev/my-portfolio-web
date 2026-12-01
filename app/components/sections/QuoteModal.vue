<script setup lang="ts">
import { useConsultoriaModal } from '~/composables/useConsultoriaModal'

type QuoteForm = {
    name: string
    email: string
    projectType: string
    budget: string
    message: string
}

const { isOpen, closeModal } = useConsultoriaModal()
const dialogRef = ref<HTMLElement | null>(null)
const closeButtonRef = ref<HTMLButtonElement | null>(null)
const isSubmitting = ref(false)
const submitError = ref('')
const isSubmitted = ref(false)
const previousFocus = ref<HTMLElement | null>(null)

const createForm = (): QuoteForm => ({
    name: '',
    email: '',
    projectType: '',
    budget: '',
    message: '',
})

const form = reactive<QuoteForm>(createForm())

watch(isOpen, async (open) => {
    if (!import.meta.client) return

    if (open) {
        isSubmitted.value = false
        submitError.value = ''
        previousFocus.value = document.activeElement instanceof HTMLElement ? document.activeElement : null
        document.body.style.overflow = 'hidden'
        await nextTick()
        closeButtonRef.value?.focus()
        return
    }

    document.body.style.overflow = ''
    previousFocus.value?.focus()
    previousFocus.value = null
})

function handleDialogKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
        closeModal()
        return
    }

    if (event.key !== 'Tab') return

    const focusable = dialogRef.value?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
    )
    if (!focusable?.length) return

    const first = focusable.item(0)
    const last = focusable.item(focusable.length - 1)
    if (!first || !last) return

    if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
    }
}

async function submitForm() {
    if (isSubmitting.value) return

    isSubmitting.value = true
    submitError.value = ''

    try {
        const response = await $fetch<{ success: boolean }>('/api/contacto', {
            method: 'POST',
            body: {
                name: form.name,
                email: form.email,
                projectType: form.projectType,
                budget: form.budget,
                message: form.message,
            },
        })

        if (!response.success) {
            throw new Error('No se pudo enviar tu solicitud. Intenta nuevamente.')
        }

        isSubmitted.value = true
        Object.assign(form, createForm())
    } catch (error) {
        if (error instanceof Error) {
            const apiError = error as Error & { data?: { statusMessage?: string } }
            submitError.value = apiError.data?.statusMessage
                || 'No se pudo conectar con el servidor de envío. Intenta nuevamente.'
        } else {
            submitError.value = 'No se pudo enviar tu solicitud. Intenta nuevamente.'
        }
    } finally {
        isSubmitting.value = false
    }
}
</script>

<template>
    <Teleport to="body">
        <Transition
            enter-active-class="transition-opacity duration-200"
            enter-from-class="opacity-0"
            enter-to-class="opacity-100"
            leave-active-class="transition-opacity duration-150"
            leave-from-class="opacity-100"
            leave-to-class="opacity-0"
        >
            <div
                v-if="isOpen"
                class="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-navy-primary/60 p-4 backdrop-blur-sm dark:bg-black/70 sm:p-6"
                @click.self="closeModal"
            >
                <section
                    ref="dialogRef"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="quote-modal-title"
                    aria-describedby="quote-modal-description"
                    tabindex="-1"
                    class="relative my-auto w-full max-w-xl rounded-2xl border border-navy-primary/10 bg-white p-6 shadow-2xl shadow-navy-primary/20 dark:border-white/10 dark:bg-dark-surface sm:p-8"
                    @keydown="handleDialogKeydown"
                >
                    <button
                        ref="closeButtonRef"
                        type="button"
                        aria-label="Cerrar formulario"
                        class="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-lg text-blue-gray-muted transition-colors hover:bg-navy-primary/5 hover:text-navy-primary focus-visible:outline-2 focus-visible:outline-orange-accent dark:text-dark-text-secondary dark:hover:bg-white/10 dark:hover:text-white"
                        @click="closeModal"
                    >
                        <Icon name="lucide:x" class="h-5 w-5" />
                    </button>

                    <template v-if="isSubmitted">
                        <div class="py-8 text-center">
                            <div class="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-green-500/10 text-green-600 dark:text-green-400">
                                <Icon name="lucide:check" class="h-7 w-7" />
                            </div>
                            <h2 id="quote-modal-title" class="font-heading text-2xl font-bold text-navy-primary dark:text-white">
                                ¡Solicitud enviada!
                            </h2>
                            <p id="quote-modal-description" class="mx-auto mt-3 max-w-sm font-body text-sm leading-relaxed text-blue-gray-muted dark:text-dark-text-secondary">
                                Gracias por compartir tu proyecto. Me pondré en contacto contigo pronto.
                            </p>
                            <button
                                type="button"
                                class="mt-7 rounded-button bg-orange-accent px-6 py-3 font-heading font-semibold text-white transition-colors hover:bg-orange-accent/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-accent"
                                @click="closeModal"
                            >
                                Listo
                            </button>
                        </div>
                    </template>

                    <template v-else>
                        <div class="pr-10">
                            <span class="font-body text-xs font-semibold uppercase tracking-[0.18em] text-orange-accent">
                                Hablemos de tu proyecto
                            </span>
                            <h2 id="quote-modal-title" class="mt-2 font-heading text-2xl font-bold text-navy-primary dark:text-white sm:text-3xl">
                                Solicita una cotización
                            </h2>
                            <p id="quote-modal-description" class="mt-2 font-body text-sm leading-relaxed text-blue-gray-muted dark:text-dark-text-secondary">
                                Cuéntame un poco sobre tu idea y te responderé por correo.
                            </p>
                        </div>

                        <form class="mt-6 space-y-4" @submit.prevent="submitForm">
                            <div class="grid gap-4 sm:grid-cols-2">
                                <label class="block font-body text-sm font-medium text-navy-primary dark:text-white">
                                    Nombre
                                    <input
                                        v-model.trim="form.name"
                                        name="name"
                                        autocomplete="name"
                                        required
                                        maxlength="100"
                                        class="mt-1.5 w-full rounded-lg border border-navy-primary/15 bg-white px-3 py-2.5 text-navy-primary outline-none transition focus:border-orange-accent focus:ring-2 focus:ring-orange-accent/20 dark:border-white/15 dark:bg-dark-bg dark:text-white"
                                        placeholder="Tu nombre"
                                    >
                                </label>

                                <label class="block font-body text-sm font-medium text-navy-primary dark:text-white">
                                    Correo electrónico
                                    <input
                                        v-model.trim="form.email"
                                        name="email"
                                        type="email"
                                        autocomplete="email"
                                        required
                                        maxlength="254"
                                        class="mt-1.5 w-full rounded-lg border border-navy-primary/15 bg-white px-3 py-2.5 text-navy-primary outline-none transition focus:border-orange-accent focus:ring-2 focus:ring-orange-accent/20 dark:border-white/15 dark:bg-dark-bg dark:text-white"
                                        placeholder="tu@correo.com"
                                    >
                                </label>
                            </div>

                            <div class="grid gap-4 sm:grid-cols-2">
                                <label class="block font-body text-sm font-medium text-navy-primary dark:text-white">
                                    Tipo de proyecto
                                    <select
                                        v-model="form.projectType"
                                        name="tipo_proyecto"
                                        required
                                        class="mt-1.5 w-full rounded-lg border border-navy-primary/15 bg-white px-3 py-2.5 text-navy-primary outline-none transition focus:border-orange-accent focus:ring-2 focus:ring-orange-accent/20 dark:border-white/15 dark:bg-dark-bg dark:text-white"
                                    >
                                        <option disabled value="">Selecciona una opción</option>
                                        <option>Landing page</option>
                                        <option>Web app</option>
                                        <option>Sitio web</option>
                                        <option>Otro</option>
                                    </select>
                                </label>

                                <label class="block font-body text-sm font-medium text-navy-primary dark:text-white">
                                    Presupuesto estimado
                                    <select
                                        v-model="form.budget"
                                        name="presupuesto"
                                        class="mt-1.5 w-full rounded-lg border border-navy-primary/15 bg-white px-3 py-2.5 text-navy-primary outline-none transition focus:border-orange-accent focus:ring-2 focus:ring-orange-accent/20 dark:border-white/15 dark:bg-dark-bg dark:text-white"
                                    >
                                        <option value="">Prefiero conversarlo</option>
                                        <option>Menos de $500</option>
                                        <option>$500 – $1,000</option>
                                        <option>$1,000 – $3,000</option>
                                        <option>Más de $3,000</option>
                                    </select>
                                </label>
                            </div>

                            <label class="block font-body text-sm font-medium text-navy-primary dark:text-white">
                                Cuéntame sobre tu proyecto
                                <textarea
                                    v-model.trim="form.message"
                                    name="message"
                                    required
                                    minlength="10"
                                    maxlength="3000"
                                    rows="4"
                                    class="mt-1.5 w-full resize-y rounded-lg border border-navy-primary/15 bg-white px-3 py-2.5 text-navy-primary outline-none transition focus:border-orange-accent focus:ring-2 focus:ring-orange-accent/20 dark:border-white/15 dark:bg-dark-bg dark:text-white"
                                    placeholder="¿Qué necesitas crear o mejorar?"
                                />
                            </label>

                            <p v-if="submitError" role="alert" class="rounded-lg bg-red-500/10 px-3 py-2 font-body text-sm text-red-700 dark:text-red-300">
                                {{ submitError }}
                            </p>

                            <button
                                type="submit"
                                :disabled="isSubmitting"
                                class="flex w-full items-center justify-center gap-2 rounded-button bg-orange-accent px-6 py-3 font-heading font-semibold text-white transition-colors hover:bg-orange-accent/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-accent disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Icon v-if="isSubmitting" name="lucide:loader-circle" class="h-5 w-5 animate-spin" />
                                {{ isSubmitting ? 'Enviando...' : 'Enviar solicitud' }}
                            </button>
                            <p class="text-center font-body text-xs text-blue-gray-muted dark:text-dark-text-secondary">
                                Tu solicitud se enviará a contacto@sevcode.dev.
                            </p>
                        </form>
                    </template>
                </section>
            </div>
        </Transition>
    </Teleport>
</template>
