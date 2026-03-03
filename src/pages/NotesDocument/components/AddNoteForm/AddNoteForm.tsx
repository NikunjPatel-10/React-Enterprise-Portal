import React, {useEffect, useState} from "react";
import "./AddNoteForm.css";
import TextArea from "../../../../shared/components/Inputs/TextArea/TextArea";
import Button from "../../../../shared/components/Buttons/Button";
import {
    saveNotes,
} from "../../utilities/services/notes-document.service";
import {notesData} from "../../utilities/model/notes-document.model";

interface AddNoteFormProps {
    setEditMode:  (editMode: boolean) => void
    setDeleteMode:  any;
    singleNoteData: notesData | null;
    fetchNotes: () => void;
    currentPage: number;
    approvedId:string | any;
    screenName:string | any
}

const AddNoteForm = ({
                         setEditMode,
                         setDeleteMode,
                         singleNoteData,
                         fetchNotes,
                         currentPage,
                         approvedId,
                         screenName
                     }: AddNoteFormProps) => {
    const [note, setNote] = useState("");
    const [noteError, setNoteError] = useState("");

    useEffect(() => {
        setNote("");
        setNoteError("");
    }, [setDeleteMode]);

    useEffect(() => {
        if (singleNoteData) {
            setNote(singleNoteData.noteDetail);
        }
    }, [singleNoteData]);


    useEffect(() => {
        setNote("");
        setNoteError("");
    }, [currentPage]);


    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault(); // Prevent page reload
    

        // Clear previous error
        setNoteError("");


        // Validate note is not empty and not just whitespace
        if (note && note.trim()) {
            const submitData = {
                noteId: singleNoteData ? singleNoteData.noteId : "",
                resource: screenName ?? '',
                resourceId: approvedId ?? '',
                notesDetail: note,
            };


            try {
                const response = await saveNotes(submitData);
                const res = response.data;
                if (res.rcode === 200) {
                    fetchNotes();
                    setEditMode(false);
                    setNote("");
                    setNoteError("");
                    setTimeout(() => {
                        document.activeElement.blur();   
                        const form = e.target; 
                        const firstInput = form.querySelector(
                          "input, select, textarea"
                        );
                    
                        if (firstInput) {
                          firstInput.focus(); 
                        }
                      }, 0);
                }

            } catch (error) {

            }
        } else {
            setNoteError("A note is required to proceed.");
        }
    };


    return (
        <>
            <form className={`add-note-form ${singleNoteData ? 'edit-mode' : ''}`} onSubmit={handleSubmit}>
                <h3 className="form-title">{singleNoteData ? "Edit Note" : "Add Note"}</h3>
                <TextArea
                    value={note}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                        setNote(e.target.value);
                        // Clear error when user starts typing
                        if (noteError) setNoteError("");
                    }}
                    maxLength={null}
                    placeholder="Write your note here"
                    style={{height: "140px"}}
                    errorMessage={noteError}
                    autoFocus={true}
                />
                <div className="footer">
                    <Button type="submit" variant="primary">
                        {singleNoteData ? "Update Note" : "Save Note"}
                    </Button>
                </div>
            </form>

        </>
    );
};

export default AddNoteForm;