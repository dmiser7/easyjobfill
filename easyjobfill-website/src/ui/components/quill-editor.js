import { useState } from 'react';
import { styled, useTheme } from '@mui/material/styles';

// References:
//     React Quill SCSS:
//         https://stackoverflow.com/a/73499275/1656858

// dynamic() fails to work when the page is loaded for the first time
// in production, because this is lazy loading, and over the internet,
// it can be slow to load, leading to an error. The following solution
// helps a little by at least catching the error and showing it to the
// user.
// Source: https://sammorrowdrums.com/working-with-reacts-lazy-in-production
//
// For this reason, we have this file to load the React Quill editor non-lazily.

export const QuillEditor = (props) => {
  const { onChange } = props;
  const theme = useTheme();
  //const [value, setValue] = useState("");

  const Editor = typeof window === 'object' ? require('react-quill') : () => false;
  /*
    This can no longer be used because when typing in the React Quill editor, the editor
    will lose focus after typing a key, requiring you to click on it again to type another
    key. The reason for this has been explained here:
        https://github.com/zenoamaro/react-quill/issues/26#issuecomment-133217422
    const EditorStyled = styled(Editor)(() => ({
        border: 1,
        borderColor: theme.palette.divider,
        borderRadius: theme.shape.borderRadius,
        borderStyle: 'solid',
        display: 'flex',
        flexDirection: 'column',
        height: '300px',
        overflow: 'hidden',
        '& .quill': {
            display: 'flex',
            flex: 1,
            flexDirection: 'column',
            overflow: 'hidden',
        },
        '& .ql-snow.ql-toolbar': {
            borderColor: theme.palette.divider,
            borderLeft: 'none',
            borderRight: 'none',
            borderTop: 'none',
            '& .ql-picker-label:hover': {
                color: theme.palette.primary.main,
            },
            '& .ql-picker-label.ql-active': {
                color: theme.palette.primary.main,
            },
            '& .ql-picker-item:hover': {
                color: theme.palette.primary.main,
            },
            '& .ql-picker-item.ql-selected': {
                color: theme.palette.primary.main,
            },
            '& button:hover': {
                color: theme.palette.primary.main,
                '& .ql-stroke': {
                    stroke: theme.palette.primary.main,
                },
            },
            '& button:focus': {
                color: theme.palette.primary.main,
                '& .ql-stroke': {
                    stroke: theme.palette.primary.main,
                },
            },
            '& button.ql-active': {
                '& .ql-stroke': {
                    stroke: theme.palette.primary.main,
                },
            },
            '& .ql-stroke': {
                stroke: theme.palette.text.primary,
            },
            '& .ql-picker': {
                color: theme.palette.text.primary,
            },
            '& .ql-picker-options': {
                backgroundColor: theme.palette.background.paper,
                border: 'none',
                borderRadius: theme.shape.borderRadius,
                boxShadow: theme.shadows[10],
                padding: theme.spacing(2),
            },
        },
        '& .ql-snow.ql-container': {
            borderBottom: 'none',
            borderColor: theme.palette.divider,
            borderLeft: 'none',
            borderRight: 'none',
            display: 'flex',
            flex: 1,
            flexDirection: 'column',
            height: 'auto',
            overflow: 'hidden',
            '& .ql-editor': {
                color: theme.palette.text.primary,
                flex: 1,
                fontFamily: theme.typography.body1.fontFamily,
                fontSize: theme.typography.body1.fontSize,
                height: 'auto',
                overflowY: 'auto',
                padding: theme.spacing(2),
                '&.ql-blank::before': {
                    color: theme.palette.text.secondary,
                    fontStyle: 'normal',
                    left: theme.spacing(2),
                },
            },
        },
    }));
    */

  return (
    <Editor
      style={{
        height: '250px',
      }}
      // theme="snow"
      className={'ql-main'} // Add a dynamic class
      onChange={(_value) => {
        //setValue(_value);
        if (typeof props.onChange !== 'undefined') {
          props.onChange(_value);
        }
      }}
      value={props.value}
    />
  );
};
