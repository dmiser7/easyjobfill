import { useCallback, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import InputAdornment from '@mui/material/InputAdornment';
import List from '@mui/material/List';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import OutlinedInput from '@mui/material/OutlinedInput';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import { chatApi } from 'src/rest-api/old/chat';
import { Scrollbar } from 'src/ui/components/scrollbar';

export const ChatComposerRecipients = (props) => {
  const { onRecipientAdd, onRecipientRemove, recipients = [], ...other } = props;
  const searchRef = useRef(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchQueryFieldLastTypedInAt, setSearchQueryFieldLastTypedInAt] = useState(0);

  const showSearchResults = !!(searchFocused && searchQuery);
  const hasSearchResults = searchResults.length > 0;

  const handleSearchPeopleForNewThreadOnType = useCallback(
    async (event, searchQueryFieldLastTypedInAt) => {
      const query = event.target.value;
      setSearchQuery(query);
      if (query === '' || query.length <= 1) {
        setSearchResults([]);
        return;
      }

      async function makeRequestAndUpdateSearchResults(query) {
        if (!query) {
          setSearchResults([]);
          return;
        }

        let queriedUsersJsonArray = [];
        await EjfApi.makeSearchUsersByNameRequestAsync(
          query.trim(),
          (success, responseBodyJson, userMessage) => {
            if (success) {
              let usersJsonArray = responseBodyJson.users;
              for (const user of usersJsonArray) {
                let finalName = user.firstName + ' ' + user.lastName;
                if (
                  ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER]
                    .user.accountType === 'recruiter'
                ) {
                  let userAccountTypeFormatted;
                  if (user.accountType == 'recruiter') {
                    userAccountTypeFormatted = 'Recruiter';
                  } else if (user.accountType == 'employee') {
                    userAccountTypeFormatted = 'Employer';
                  } else if (user.accountType == 'searchFirm') {
                    userAccountTypeFormatted = 'Search Firm';
                  }
                  finalName += ' (' + userAccountTypeFormatted + ')';
                }
                queriedUsersJsonArray.push({
                  id: user.id,
                  name: finalName,
                  accountType: user.accountType,
                });
              }
            }
          }
        );
        setSearchResults(queriedUsersJsonArray);
      }

      // This doesn't perfectly make a request after the very last letter
      // the user has typed, but it is about 1 - 3 letters close.
      // However, the proper solution would be to run an infinite loop
      // that checks the last time a user has typed and if greater than
      // a specific threshold, make the request. This could maybe be
      // done in the future if the current method doesn't suffice.
      let currentTypeEventLastTypeEventDelta = Date.now() - searchQueryFieldLastTypedInAt;
      setSearchQueryFieldLastTypedInAt(Date.now());
      if (currentTypeEventLastTypeEventDelta < 1200) {
        setTimeout(() => {
          let currentTypeEventLastTypeEventDelta2 = Date.now() - searchQueryFieldLastTypedInAt;
          let searchUsersReqsMadeAt =
            ReduxStore.getState().ejfRequestMetadata[
              RestApiConstants.RequestUris.SEARCH_USERS_BY_NAME
            ].madeAt;
          let reqsNowDelta = Date.now() - searchUsersReqsMadeAt;
          if (reqsNowDelta > 1200 && currentTypeEventLastTypeEventDelta2 > 1200) {
            makeRequestAndUpdateSearchResults(query);
          }
        }, 1200);
      } else {
        makeRequestAndUpdateSearchResults(query);
      }
      if (!query) {
        setSearchResults([]);
        return;
      }
    },
    []
  );

  const handleSearchClickAway = useCallback(() => {
    if (showSearchResults) {
      setSearchFocused(false);
    }
  }, [showSearchResults]);

  const handleSearchFocus = useCallback(() => {
    setSearchFocused(true);
  }, []);

  const handleSearchSelect = useCallback(
    (contact) => {
      setSearchQuery('');
      onRecipientAdd?.(contact);
    },
    [onRecipientAdd]
  );

  return (
    <>
      <Box {...other}>
        <Scrollbar>
          <Box
            sx={{
              alignItems: 'center',
              display: 'flex',
              p: 2,
            }}
          >
            <ClickAwayListener onClickAway={handleSearchClickAway}>
              <Box sx={{ mr: 1 }}>
                <OutlinedInput
                  fullWidth
                  onChange={() => {
                    handleSearchPeopleForNewThreadOnType(event, searchQueryFieldLastTypedInAt);
                  }}
                  onFocus={handleSearchFocus}
                  placeholder="Search people"
                  ref={searchRef}
                  startAdornment={
                    <InputAdornment position="start">
                      <SvgIcon>
                        <SearchMdIcon />
                      </SvgIcon>
                    </InputAdornment>
                  }
                  sx={{
                    '&.MuiInputBase-root': {
                      height: 40,
                      minWidth: 260,
                    },
                  }}
                  value={searchQuery}
                />
                {showSearchResults && (
                  <Popper
                    anchorEl={searchRef.current}
                    open={searchFocused}
                    placement="bottom-start"
                  >
                    <Paper
                      elevation={16}
                      sx={{
                        borderColor: 'divider',
                        borderStyle: 'solid',
                        borderWidth: 1,
                        maxWidth: '100%',
                        mt: 1,
                        width: 320,
                      }}
                    >
                      {hasSearchResults ? (
                        <>
                          <Box
                            sx={{
                              px: 2,
                              pt: 2,
                            }}
                          >
                            <Typography
                              color="text.secondary"
                              variant="subtitle2"
                            >
                              Users
                            </Typography>
                          </Box>
                          <List>
                            {searchResults.map((contact) => (
                              <ListItemButton
                                key={contact.id}
                                onClick={() => handleSearchSelect(contact)}
                              >
                                <ListItemAvatar>
                                  <Avatar src={contact.avatar} />
                                </ListItemAvatar>
                                <ListItemText
                                  primary={contact.name}
                                  primaryTypographyProps={{
                                    noWrap: true,
                                    variant: 'subtitle2',
                                  }}
                                />
                              </ListItemButton>
                            ))}
                          </List>
                        </>
                      ) : (
                        <Box
                          sx={{
                            p: 2,
                            textAlign: 'center',
                          }}
                        >
                          <Typography
                            gutterBottom
                            variant="h6"
                          >
                            Nothing Found
                          </Typography>
                          <Typography
                            color="text.secondary"
                            variant="body2"
                          >
                            We couldn&apos;t find any matches for &quot;{searchQuery}&quot;. Try
                            checking for typos or using complete words.
                          </Typography>
                        </Box>
                      )}
                    </Paper>
                  </Popper>
                )}
              </Box>
            </ClickAwayListener>
            <Typography
              color="text.secondary"
              sx={{ mr: 2 }}
              variant="body2"
            >
              To:
            </Typography>
            <Stack
              alignItems="center"
              direction="row"
              spacing={2}
            >
              {recipients.map((recipient) => (
                <Chip
                  avatar={<Avatar src={recipient.avatar} />}
                  key={recipient.id}
                  label={recipient.name}
                  onDelete={() => {
                    onRecipientRemove?.(recipient.id);
                    setSearchResults([]);
                  }}
                />
              ))}
            </Stack>
          </Box>
        </Scrollbar>
      </Box>
    </>
  );
};

ChatComposerRecipients.propTypes = {
  onRecipientAdd: PropTypes.func,
  onRecipientRemove: PropTypes.func,
  recipients: PropTypes.array,
};
