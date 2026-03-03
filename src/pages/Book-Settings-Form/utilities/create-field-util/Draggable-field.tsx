import {FormField, FormSection} from "../../../../shared/utilities/model/form.model.ts";
import React from "react";
import {useDrag, useDrop} from "react-dnd";
import {DynamicField} from "../../../../shared/components/Fields/DynamicField/DynamicField.tsx";
import {Delete} from "../../../../shared/utilities/assets/shared.assets.ts";
const FIELD_TYPE = "field";

interface DraggableFieldProps {
    schemaFields: FormSection;
    field: FormField;
    sectionId: string;
    index: number;
    moveField: (sectionId: string, dragIndex: number, hoverIndex: number) => void;
    onEditField: (field: FormField) => void;
    onDeleteField: (fieldId: string, sectionId: string) => void;
}

const DraggableField: React.FC<DraggableFieldProps> = ({
                                                           field,
                                                           sectionId,
                                                           index,
                                                           moveField,
                                                           onEditField,
                                                           onDeleteField,
                                                       }) => {
    const ref = React.useRef<HTMLDivElement>(null);

    const [{isDragging}, drag] = useDrag({
        type: FIELD_TYPE,
        item: {sectionId, index},
        collect: (monitor) => ({
            isDragging: monitor.isDragging(),
        }),
    });

    const [, drop] = useDrop({
        accept: FIELD_TYPE,
        hover: (item: { sectionId: string; index: number }, monitor) => {
            if (!ref.current) {
                return;
            }

            if (item.sectionId !== sectionId) {
                return;
            }

            const dragIndex = item.index;
            const hoverIndex = index;

            if (dragIndex === hoverIndex) {
                return;
            }

            const hoverBoundingRect = ref.current.getBoundingClientRect();
            const hoverMiddleY =
                (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
            const clientOffset = monitor.getClientOffset();
            const hoverClientY = clientOffset!.y - hoverBoundingRect.top;

            if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
                return;
            }

            if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
                return;
            }

            moveField(sectionId, dragIndex, hoverIndex);
            item.index = hoverIndex;
        },
    });

    drag(drop(ref));
    return (
        <div
            ref={ref}
            className={`draggable-field ${isDragging ? "dragging" : ""}`}
            style={{
                opacity: isDragging ? 0.5 : 1,
                height: "100%",
                cursor: "move",
                marginBottom: "8px",
                padding: "8px",
                borderRadius: "4px",
                border: "1px solid #ccc",
                borderStyle: "dashed",
                transform: isDragging ? "scale(1.02)" : "scale(1)",
                boxShadow: isDragging ? "0 5px 15px rgba(0,0,0,0.2)" : "none",
                transition: "all 0.25s ease",
                position: "relative",
                zIndex: isDragging ? 1000 : field.type === "SELECT" ? 1 : "",
            }}
        >
            <label htmlFor={field.id} className="field-label edit-label">
                {(<span className="settings-icon" onClick={() => onEditField(field)}>
          ⚙️
        </span>)}
                {(<img
                    src={Delete}
                    alt="delete"
                    className="delete-icon"
                    style={{
                        cursor: "pointer",
                        width: "16px",
                        height: "16px",
                        marginLeft: "8px",
                    }}
                    onClick={() => onDeleteField(field.id, sectionId)}
                />)}
            </label>

            <DynamicField field={field}/>
        </div>
    );
};

export default DraggableField;