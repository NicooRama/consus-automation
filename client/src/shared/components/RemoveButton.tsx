import { Button, ConfirmationPopoverButton } from '@consus/react-ui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash } from '@fortawesome/free-solid-svg-icons';

interface RemoveButtonProps {
    message: string;
    onRemove: () => void | Promise<void>;
}

/** Borrar con confirmación: el `EntityListCard` de v4, separado de la tarjeta. */
export const RemoveButton = ({ message, onRemove }: RemoveButtonProps) => (
    <ConfirmationPopoverButton message={message} onAccept={() => onRemove()}>
        {({ onClick }) => (
            <Button variant="ghost" intent="danger" size="sm" iconStart={<FontAwesomeIcon icon={faTrash} />} onClick={onClick}>
                Eliminar
            </Button>
        )}
    </ConfirmationPopoverButton>
);
