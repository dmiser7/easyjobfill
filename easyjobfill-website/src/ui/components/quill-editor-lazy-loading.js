import dynamic from 'next/dynamic';
// import React from 'react';
import { styled } from '@mui/material/styles';

// dynamic() fails to work when the page is loaded for the first time
// in production, because this is lazy loading, and over the internet,
// it can be slow to load, leading to an error. The following solution
// helps a little by at least catching the error and showing it to the
// user.
// Source: https://sammorrowdrums.com/working-with-reacts-lazy-in-production

export const errorLoading = (err) => {
  toastr.error(
    'An error has occured',
    'Please refresh the page. Otherwise, it will refresh automatically in 4 seconds.'
  );
  setTimeout(() => window.location.reload(), 4000);
};
// function delayPromise(promiseCreator, delayMs) {
//   return new Promise(resolve => {
//     setTimeout(resolve, delayMs);
//   }).then(promiseCreator);
// }
// export function promiseRetry(promiseCreator, nTimes = 3, delayMs = 1500) {
//   // Retries nTimes with a delay of delayMs on before subsequent retries
//   return new Promise((resolve, reject) => {
//     let promise = promiseCreator();
//     for (let i = 1; i < nTimes; i++) {
//       promise = promise.catch(() => delayPromise(promiseCreator, delayMs));
//     }
//     promise.catch(reject).then(resolve);
//   });
// }

const Editor = dynamic(() => import('react-quill').catch(errorLoading), {
  ssr: false,
  loading: () => null,
});
// const Editor = React.lazy(() => import('react-quill'), {
//     ssr: false,
//     loading: () => null,
// });

export const QuillEditor = styled(Editor)(({ theme }) => ({
  border: 1,
  borderColor: theme.palette.divider,
  borderRadius: theme.shape.borderRadius,
  borderStyle: 'solid',
  display: 'flex',
  flexDirection: 'column',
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
