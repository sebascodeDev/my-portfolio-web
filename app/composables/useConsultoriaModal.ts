export const useConsultoriaModal = () => {
    const isOpen = useState<boolean>('consultoria-modal-open', () => false)

    const openModal = () => {
        isOpen.value = true
    }

    const closeModal = () => {
        isOpen.value = false
    }

    return { isOpen, openModal, closeModal }
}
