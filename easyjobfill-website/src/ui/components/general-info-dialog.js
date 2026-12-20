import React, { useState } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

export function GeneralInfoDialog(props) {
  const [open, setOpen] = useState(true);

  const handleClickOpen = () => {
    setOpen(true);
    if (typeof props.handleClickOpen !== 'undefined') {
      props.handleClickOpen();
    }
  };

  const handleClose = () => {
    setOpen(false);
    if (typeof props.handleClose !== 'undefined') {
      props.handleClose();
    }
  };

  return (
    <React.Fragment>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="md"
        aria-describedby="alert-dialog-description"
      >
        <DialogContent>
          {props.contentComponent ? (
            React.isValidElement(props.contentComponent) ? (
              props.contentComponent
            ) : (
              React.createElement(props.contentComponent)
            )
          ) : (
            <DialogContentText id="alert-dialog-description">{props.message}</DialogContentText>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleClose}
            autoFocus
          >
            Okay
          </Button>
        </DialogActions>
      </Dialog>
    </React.Fragment>
  );
}
