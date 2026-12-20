import { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import PlusIcon from '@untitled-ui/icons-react/build/esm/Plus';
import XIcon from '@untitled-ui/icons-react/build/esm/X';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import { chatApi } from 'src/rest-api/old/chat';
import { Scrollbar } from 'src/ui/components/scrollbar';
import { useMockedUser } from 'src/ui/hooks/use-mocked-user';
import { useRouter } from 'src/ui/hooks/use-router';
import { paths } from 'src/paths';
import { useSelector } from 'src/database/old';

import { ChatSidebarSearch } from './chat-sidebar-search';
import { ChatThreadItem } from './chat-thread-item';

export const ChatSidebar = (props) => {
  const { threadKey, container, onClose, open, messageThreads, ...other } = props;
  const router = useRouter();
  let userJsonObje =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
  const [componentValueLoggedInUser, setComponentValueLoggedInUser] = useState({
    id: userJsonObje.id,
    name: userJsonObje.firstName + ' ' + userJsonObje.lastName,
    email: userJsonObje.emailAddress,
  });
  const [componentValueMessageThreads, setComponentValueMessageThreads] = useState(messageThreads);
  const [componentValueCurrentThreadId, setComponentValueCurrentThreadId] = useState(
    messageThreads.length > 0 ? messageThreads[0].id : 0
  );
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [messageRecipientSearchResults, setMessageRecipientSearchResults] = useState([]);
  const mdUp = useMediaQuery((theme) => theme.breakpoints.up('md'));

  useEffect(() => {
    // Note: This useEffect always runs right before the useEffect in messages.js.

    // We need to set the componentValueMessageThreads value here for some reason
    // for the UI to get updated, even though the "messageThreads" variable from
    // props does get updated.
    if (componentValueMessageThreads.allIds.length !== messageThreads.allIds.length) {
      setComponentValueMessageThreads(messageThreads);
    }

    // We could just pass in the message threads as a parameter to this component
    // (ChatSidebar), but this is also an interesting approach which we'll keep for
    // now. However, only if componentValueCurrentThreadId is not undefined, as this
    // means the page is not being started from the "compose" view.
    // Update:
    //     The component parameter method is used once again as the parent component
    //     q
    /*if (typeof componentValueCurrentThreadId === 'undefined') {
            (async () => {
                const sleep = (delay) => new Promise((resolve) => setTimeout(resolve, delay))
                for (let i = 0; i < 160; i++) { // 50 * 160 = 100 * 80 = 8000 (8 seconds)
                    let currMesgThreads = ReduxStore.getState().appState.general.currentlyUsedMessageThreads;
                    if (typeof currMesgThreads !== 'undefined') {
                        setComponentValueMessageThreads(currMesgThreads);
                        setComponentValueCurrentThreadId(currMesgThreads.length > 0 ? currMesgThreads[0].id : 0);
                        break;
                    }
                    await sleep(50); // 50 ms
                }
            })();
        } else {
            // Trying to clear the selected thread when returning from the compose view.
            // if (typeof threadKey === 'undefined') { // We're in the "compose" view.
            //     setComponentValueCurrentThreadId(undefined);
            // }
        }*/
  }, [threadKey, messageThreads, componentValueMessageThreads]);

  const handleCompose = useCallback(() => {
    router.push(paths.dashboard.messages + '?compose=true');
  }, [router]);

  const handleCurrentMessageThreadsRecepientSearchOnType = useCallback(
    async (event, componentValueMessageThreads) => {
      const { value } = event.target;
      setSearchQuery(value);

      if (!value) {
        setMessageRecipientSearchResults([]);
        return;
      }

      if (typeof componentValueMessageThreads === 'undefined') {
        setMessageRecipientSearchResults([]);
      } else {
        let newSearchResults = [];
        Object.keys(componentValueMessageThreads.byId).forEach(function (key) {
          let compMesgThread = componentValueMessageThreads.byId[key];
          for (const participant of compMesgThread.participants) {
            if (participant.name.toLowerCase().includes(value.toLowerCase())) {
              newSearchResults.push(participant);
            }
          }
        });
        setMessageRecipientSearchResults(newSearchResults);
      }
    },
    []
  );

  const handleSearchClickAway = useCallback(() => {
    if (searchFocused) {
      setSearchFocused(false);
      setSearchQuery('');
    }
  }, [searchFocused]);

  const handleSearchFocus = useCallback(() => {
    setSearchFocused(true);
  }, []);

  const handleSearchSelect = useCallback(
    (contact, componentValueMessageThreads) => {
      /*
        Contact e.g.:
            {
                "id": 4,
                "name": "Henry George"
                "accountType": "recruiter"
            }
        */

      let foundParticipant = [];
      outer: for (const key of Object.keys(componentValueMessageThreads.byId)) {
        let compMesgThread = componentValueMessageThreads.byId[key];
        for (const participant of compMesgThread.participants) {
          if (participant.id === contact.id) {
            setSearchFocused(false);
            setSearchQuery('');

            handleThreadSelect(key, componentValueMessageThreads);
            break outer;
          }
        }
      }
    },
    [router]
  );

  const handleThreadSelect = useCallback(
    (threadId, componentValueMessageThreads) => {
      setComponentValueCurrentThreadId(threadId);

      const thread = componentValueMessageThreads.byId[threadId];

      if (typeof thread === 'undefined') {
        router.push(paths.dashboard.messages);
      } else {
        router.push(paths.dashboard.messages + `?threadKey=${thread.id}`);
      }
    },
    [router, componentValueMessageThreads, componentValueLoggedInUser]
  );

  const content = (
    <div>
      <Stack
        alignItems="center"
        direction="row"
        spacing={2}
        sx={{ p: 2 }}
      >
        <Typography
          variant="h5"
          sx={{ flexGrow: 1 }}
        >
          Messages
        </Typography>
        <Button
          onClick={handleCompose}
          startIcon={
            <SvgIcon>
              <PlusIcon />
            </SvgIcon>
          }
          variant="contained"
        >
          New
        </Button>
        {!mdUp && (
          <IconButton onClick={onClose}>
            <SvgIcon>
              <XIcon />
            </SvgIcon>
          </IconButton>
        )}
      </Stack>
      <ChatSidebarSearch
        isFocused={searchFocused}
        onChange={(event) => {
          handleCurrentMessageThreadsRecepientSearchOnType(event, componentValueMessageThreads);
        }}
        onClickAway={handleSearchClickAway}
        onFocus={handleSearchFocus}
        onSelect={(contact) => {
          handleSearchSelect(contact, componentValueMessageThreads);
        }}
        query={searchQuery}
        results={messageRecipientSearchResults}
      />
      <Box sx={{ display: searchFocused ? 'none' : 'block' }}>
        <Scrollbar>
          <Stack
            component="ul"
            spacing={0.5}
            sx={{
              listStyle: 'none',
              m: 0,
              p: 2,
            }}
          >
            {typeof componentValueMessageThreads !== 'undefined' &&
              typeof componentValueCurrentThreadId !== 'undefined' && (
                <>
                  {componentValueMessageThreads.allIds.map((threadId) => (
                    <ChatThreadItem
                      active={componentValueCurrentThreadId === threadId}
                      key={threadId}
                      onSelect={() => {
                        handleThreadSelect(threadId, componentValueMessageThreads);
                      }}
                      thread={componentValueMessageThreads.byId[threadId]}
                    />
                  ))}
                </>
              )}
          </Stack>
        </Scrollbar>
      </Box>
    </div>
  );

  if (mdUp) {
    return (
      <Drawer
        anchor="left"
        open={open}
        PaperProps={{
          sx: {
            position: 'relative',
            width: 380,
          },
        }}
        SlideProps={{ container }}
        variant="persistent"
        {...other}
      >
        {content}
      </Drawer>
    );
  }

  return (
    <Drawer
      anchor="left"
      hideBackdrop
      ModalProps={{
        container,
        sx: {
          pointerEvents: 'none',
          position: 'absolute',
        },
      }}
      onClose={onClose}
      open={open}
      PaperProps={{
        sx: {
          maxWidth: '100%',
          width: 380,
          pointerEvents: 'auto',
          position: 'absolute',
        },
      }}
      SlideProps={{ container }}
      variant="temporary"
      {...other}
    >
      {content}
    </Drawer>
  );
};

ChatSidebar.propTypes = {
  container: PropTypes.any,
  onClose: PropTypes.func,
  open: PropTypes.bool,
};
