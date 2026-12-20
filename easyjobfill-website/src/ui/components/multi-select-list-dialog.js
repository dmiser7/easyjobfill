/*
File:
    multi-select-list-dialog.js

Description:
    A multi-select list dialog

Sample usage:
    const MULTI_SELECT_DIALOG_VALUES = [ 'value 1', 'value 2', 'value 3' ];
    const [configShowMultiSelectDialog, setConfigShowMultiSelectDialog] = useState(false);
    const [multiSelectDialogSelectedValue, setMultiSelectDialogSelectedValue] = useState(MULTI_SELECT_DIALOG_VALUES[1]);

    <MultiSelectListDialog
        title={'Please choose an option'}
        values={MULTI_SELECT_DIALOG_VALUES}
        selectedValue={multiSelectDialogSelectedValue}
        open={isMultiSelectDialogOpen}
        onClose={(value) => {
            setConfigShowMultiSelectDialog(false);
            setMultiSelectDialogSelectedValue(value);
        }}
    />
*/

import * as React from 'react';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import DialogTitle from '@mui/material/DialogTitle';
import Dialog from '@mui/material/Dialog';
import PersonIcon from '@mui/icons-material/Person';
import AddIcon from '@mui/icons-material/Add';
import Typography from '@mui/material/Typography';
import { blue } from '@mui/material/colors';

export function MultiSelectListDialog(props) {
  const { title, values, selectedValue, open, onClose } = props;

  const handleClose = () => {
    onClose(selectedValue);
  };
  const handleListItemClick = (value) => {
    onClose(value);
  };

  return (
    <Dialog
      onClose={handleClose}
      open={open}
    >
      <DialogTitle>{title}</DialogTitle>
      <List sx={{ pt: 0 }}>
        {values.map((value) => (
          <ListItem
            button
            onClick={() => handleListItemClick(value)}
            key={value}
          >
            {false && (
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: blue[100], color: blue[600] }}>
                  <PersonIcon />
                </Avatar>
              </ListItemAvatar>
            )}
            <ListItemText primary={value} />
          </ListItem>
        ))}
        {false && (
          <ListItem
            autoFocus
            button
            onClick={() => handleListItemClick('addAccount')}
          >
            <ListItemAvatar>
              <Avatar>
                <AddIcon />
              </Avatar>
            </ListItemAvatar>
            <ListItemText primary="Add account" />
          </ListItem>
        )}
      </List>
    </Dialog>
  );
}
