'use client';

import React, { useState } from 'react';
import './NotesDocGrid.css';
import { documentData, notesData } from '../../utilities/model/notes-document.model';
import DocumentNoteCard from '../DocumentCard/Document';
import NoteCard from '../NoteCard/NoteCard';
import EmptyTable from '../../../../shared/components/EmptyTable/EmptyTable';

interface NotesDocGridProps {
  onDeleteNote?: (rowData: notesData ) => void;
  onEditNote?: (rowData: notesData ) => void;
  onViewNote?: (rowData: notesData ) => void;
  onDeleteDocument?: (rowData: documentData ) => void;
  onEditDocument?: (rowData: documentData ) => void;
  onViewDocument?: (rowData: documentData ) => void;
  data: notesData[] | documentData[];
  isNotes: boolean;
}

const NotesDocGrid  = ({ data, isNotes,onDeleteNote, onEditNote, onViewNote,onDeleteDocument, onEditDocument,onViewDocument}:NotesDocGridProps) => {

  const rows = [];
  for (let i = 0; i < data.length; i += 2) {
    rows.push(data.slice(i, i + 2));
  }

  return (
    <div id='grid-wrapper' className="notes-doc-grid">


    {rows.length > 0 ?   rows.map((row, rowIndex) => (
        <div key={rowIndex} className="notes-doc-row">
          {row.map((item, index) => (
            <React.Fragment key={item.id}>
              <div className="notes-doc-card-wrapper">
                {isNotes ? (
                  <NoteCard data={item} onDeleteNote={onDeleteNote} onEditNote={onEditNote} onViewNote={onViewNote}     />
                ) : ( 
                  <DocumentNoteCard data={item} onDeleteDocument={onDeleteDocument} onEditDocument={onEditDocument} onViewDocument={onViewDocument} />
                )}
              </div>
              {index < row.length - 1 && <div className="notes-doc-divider" />}
            </React.Fragment>
          ))}

          {row.length < 2 &&
            Array(2 - row.length).fill(0).map((_, index) => (
              <div key={`empty-${rowIndex}-${index}`} className="notes-doc-card-wrapper empty-card" />
            ))}
        </div>
      ))
    
    : 
    <EmptyTable/>
    }

    </div>
  );
};

export default NotesDocGrid;
