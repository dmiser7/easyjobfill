import React, { useState } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

export function BasicQuestionAnswerDialog(props) {
  const [open, setOpen] = useState(true);

  const handleClickOpen = () => {
    setOpen(true);
    if (typeof props.handleClickOpen !== 'undefined') {
      props.handleClickOpen();
    }
  };
  const handleOnClose = () => {
    setOpen(false);
    if (typeof props.handleOnClose !== 'undefined') {
      props.handleOnClose();
    }
  };
  const handleButton1Click = () => {
    setOpen(false);
    if (typeof props.handleButton1Click !== 'undefined') {
      props.handleButton1Click();
    }
  };
  const handleButton2Click = () => {
    setOpen(false);
    if (typeof props.handleButton2Click !== 'undefined') {
      props.handleButton2Click();
    }
  };
  const handleButton3Click = () => {
    setOpen(false);
    if (typeof props.handleButton3Click !== 'undefined') {
      props.handleButton3Click();
    }
  };

  return (
    <React.Fragment>
      <Dialog
        open={open}
        onClose={handleOnClose}
        aria-describedby="alert-dialog-description"
      >
        <DialogContent>
          <DialogContentText id="alert-dialog-description">{props.message}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleButton1Click}
            autoFocus
          >
            {props.button1Text}
          </Button>
          <Button
            onClick={handleButton2Click}
            autoFocus
          >
            {props.button2Text}
          </Button>
          {typeof props.button3Text !== 'undefined' && (
            <Button
              onClick={handleButton3Click}
              autoFocus
            >
              {props.button3Text}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </React.Fragment>
  );
}
