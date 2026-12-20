import { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import Camera01Icon from '@untitled-ui/icons-react/build/esm/Camera01';
import User01Icon from '@untitled-ui/icons-react/build/esm/User01';
import { alpha } from '@mui/system/colorManipulator';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import ReduxStore from 'src/database/new/redux-store';
import * as AppUtils from 'src/utils/new/app-utils';
import { paths } from 'src/paths';
import { useRouter } from 'src/ui/hooks/use-router';
import { RestApiConstants } from 'src/rest-api/new';
import { GeneralInfoDialog } from 'src/ui/components/general-info-dialog';

export const AccountGeneralSettings = (props) => {
  const router = useRouter();
  const [statusIsUpdatingEmailAddress, setStatusIsUpdatingEmailAddress] = useState(false);
  const [statusIsUpdatingPhoneNumber, setStatusIsUpdatingPhoneNumber] = useState(false);
  const [statusDidClickDeleteAccountButton, setStatusDidClickDeleteAccountButton] = useState(false);
  const [statusIsDeletingAccount, setStatusIsDeletingAccount] = useState(false);
  const [confGeneralInfoDialogMessage, setConfGeneralInfoDialogMessage] = useState();
  const [compValueUserJsonObje] = useState(
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user
  );
  const [fieldValueUserEmailAddress, setFieldValueUserEmailAddress] = useState(
    compValueUserJsonObje.emailAddress
  );
  const [fieldValueUserPhoneNumber, setFieldValueUserPhoneNumber] = useState(
    compValueUserJsonObje.phoneNumber
  );
  const [fieldValueDeleteAccountUserName, setFieldValueDeleteAccountUserName] = useState();
  const [fieldValueDeleteAccountUserPassword, setFieldValueDeleteAccountUserPassword] = useState();

  useEffect(() => {}, []);

  return (
    <Stack
      spacing={4}
      {...props}
    >
      {typeof confGeneralInfoDialogMessage !== 'undefined' && (
        <GeneralInfoDialog
          message={confGeneralInfoDialogMessage}
          handleClose={() => {
            setConfGeneralInfoDialogMessage(undefined);
            if (confGeneralInfoDialogMessage.includes('account has been deleted')) {
              AppUtils.logOutUser(true);

              router.push(paths.auth.login);
            }
          }}
        />
      )}
      <Card>
        <CardContent>
          <Grid
            container
            spacing={3}
          >
            <Grid
              xs={12}
              md={4}
            >
              <Typography variant="h6">Basic details</Typography>
            </Grid>
            <Grid
              xs={12}
              md={8}
            >
              <Stack spacing={3}>
                {/*
                                <Stack
                                    alignItems="center"
                                    direction="row"
                                    spacing={2}
                                >
                                    <Box
                                        sx={{
                                            borderColor: 'neutral.300',
                                            borderRadius: '50%',
                                            borderStyle: 'dashed',
                                            borderWidth: 1,
                                            p: '4px',
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                borderRadius: '50%',
                                                height: '100%',
                                                width: '100%',
                                                position: 'relative',
                                            }}
                                        >
                                            <Box
                                                sx={{
                                                    alignItems: 'center',
                                                    backgroundColor: (theme) => alpha(theme.palette.neutral[700], 0.5),
                                                    borderRadius: '50%',
                                                    color: 'common.white',
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    height: '100%',
                                                    justifyContent: 'center',
                                                    left: 0,
                                                    opacity: 0,
                                                    position: 'absolute',
                                                    top: 0,
                                                    width: '100%',
                                                    zIndex: 1,
                                                    '&:hover': {
                                                        opacity: 1,
                                                    },
                                                }}
                                            >
                                                <Stack
                                                    alignItems="center"
                                                    direction="row"
                                                    spacing={1}
                                                >
                                                    <SvgIcon color="inherit">
                                                        <Camera01Icon />
                                                    </SvgIcon>
                                                    <Typography
                                                        color="inherit"
                                                        variant="subtitle2"
                                                        sx={{ fontWeight: 700 }}
                                                    >
                                                        Select
                                                    </Typography>
                                                </Stack>
                                            </Box>
                                            <Avatar
                                                src={avatar}
                                                sx={{
                                                    height: 100,
                                                    width: 100,
                                                }}
                                            >
                                                <SvgIcon>
                                                    <User01Icon />
                                                </SvgIcon>
                                            </Avatar>
                                        </Box>
                                    </Box>
                                    <Button
                                        color="inherit"
                                        size="small"
                                    >
                                        Change
                                    </Button>
                                </Stack>
                                */}
                <Stack
                  alignItems="center"
                  direction="row"
                  spacing={2}
                >
                  <TextField
                    defaultValue={
                      compValueUserJsonObje.firstName + ' ' + compValueUserJsonObje.lastName
                    }
                    disabled
                    label="Full Name"
                    sx={{ flexGrow: 1 }}
                  />
                </Stack>
                <Stack
                  alignItems="center"
                  direction="row"
                  spacing={2}
                >
                  <TextField
                    label="Email Address"
                    required
                    sx={{
                      flexGrow: 1,
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderStyle: 'dashed',
                      },
                    }}
                    disabled={!statusIsUpdatingEmailAddress}
                    defaultValue={fieldValueUserEmailAddress}
                    onChange={(event) => {
                      let valueFrmtd = event.target.value.replace(/\s{2,}/g, ' ').trim();
                      setFieldValueUserEmailAddress(valueFrmtd);
                    }}
                  />
                  <Button
                    color="inherit"
                    size="small"
                    onClick={async () => {
                      if (statusIsUpdatingEmailAddress) {
                        if (!/^.{2,60}$/.test(fieldValueUserEmailAddress)) {
                          setConfGeneralInfoDialogMessage('Email invalid.');
                          return;
                        }

                        let updatedUser = {
                          //'countryCode': 1,
                          emailAddress: fieldValueUserEmailAddress,
                        };

                        await EjfApi.makeUpdateUserRequestAsync(
                          updatedUser,
                          (success, responseBodyJson, userMessage) => {
                            if (success) {
                              ReduxStore.dispatch(
                                ReducerActions.EjfRequestData.setData(
                                  RestApiConstants.RequestUris.LOG_IN_USER,
                                  {
                                    ...ReduxStore.getState().ejfRequestData[
                                      RestApiConstants.RequestUris.LOG_IN_USER
                                    ],
                                    user: {
                                      ...compValueUserJsonObje,
                                      emailAddress: fieldValueUserEmailAddress,
                                    },
                                  }
                                )
                              );

                              setStatusIsUpdatingEmailAddress(!statusIsUpdatingEmailAddress);
                            } else {
                              setConfGeneralInfoDialogMessage(
                                'Failed to update email: ' + userMessage
                              );
                            }
                          }
                        );
                      } else {
                        setStatusIsUpdatingEmailAddress(!statusIsUpdatingEmailAddress);
                      }
                    }}
                  >
                    {statusIsUpdatingEmailAddress ? 'Save' : 'Edit'}
                  </Button>
                </Stack>
                <Stack
                  alignItems="center"
                  direction="row"
                  spacing={2}
                >
                  <TextField
                    label="Phone Number"
                    required
                    sx={{
                      flexGrow: 1,
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderStyle: 'dashed',
                      },
                    }}
                    disabled={!statusIsUpdatingPhoneNumber}
                    defaultValue={fieldValueUserPhoneNumber}
                    onChange={(event) => {
                      let valueFrmtd = event.target.value.replace(/\s{2,}/g, ' ').trim();
                      setFieldValueUserPhoneNumber(valueFrmtd);
                    }}
                  />
                  <Button
                    color="inherit"
                    size="small"
                    onClick={async () => {
                      if (statusIsUpdatingPhoneNumber) {
                        if (!/^([0-9]{4,11})$/.test(fieldValueUserPhoneNumber)) {
                          setConfGeneralInfoDialogMessage('Phone number invalid.');
                          return;
                        }

                        let updatedUser = {
                          countryCode: 1,
                          phoneNumber: fieldValueUserPhoneNumber,
                        };

                        await EjfApi.makeUpdateUserRequestAsync(
                          updatedUser,
                          (success, responseBodyJson, userMessage) => {
                            if (success) {
                              ReduxStore.dispatch(
                                ReducerActions.EjfRequestData.setData(
                                  RestApiConstants.RequestUris.LOG_IN_USER,
                                  {
                                    ...ReduxStore.getState().ejfRequestData[
                                      RestApiConstants.RequestUris.LOG_IN_USER
                                    ],
                                    user: {
                                      ...compValueUserJsonObje,
                                      phoneNumber: fieldValueUserPhoneNumber,
                                    },
                                  }
                                )
                              );

                              setStatusIsUpdatingPhoneNumber(!statusIsUpdatingPhoneNumber);
                            } else {
                              setConfGeneralInfoDialogMessage(
                                'Failed to update phone number: ' + userMessage
                              );
                            }
                          }
                        );
                      } else {
                        setStatusIsUpdatingPhoneNumber(!statusIsUpdatingEmailAddress);
                      }
                    }}
                  >
                    {statusIsUpdatingPhoneNumber ? 'Save' : 'Edit'}
                  </Button>
                </Stack>
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      {/*
            <Card>
                <CardContent>
                    <Grid
                        container
                        spacing={3}
                    >
                        <Grid
                            xs={12}
                            md={4}
                        >
                            <Typography variant="h6">Public profile</Typography>
                        </Grid>
                        <Grid
                            xs={12}
                            sm={12}
                            md={8}
                        >
                            <Stack
                                divider={<Divider />}
                                spacing={3}
                            >
                                <Stack
                                    alignItems="flex-start"
                                    direction="row"
                                    justifyContent="space-between"
                                    spacing={3}
                                >
                                    <Stack spacing={1}>
                                        <Typography variant="subtitle1">Make Contact Info Public</Typography>
                                        <Typography
                                            color="text.secondary"
                                            variant="body2"
                                        >
                                            Means that anyone viewing your profile will be able to see your contacts
                                            details.
                                        </Typography>
                                    </Stack>
                                    <Switch />
                                </Stack>
                                <Stack
                                    alignItems="flex-start"
                                    direction="row"
                                    justifyContent="space-between"
                                    spacing={3}
                                >
                                    <Stack spacing={1}>
                                        <Typography variant="subtitle1">Available to hire</Typography>
                                        <Typography
                                            color="text.secondary"
                                            variant="body2"
                                        >
                                            Toggling this will let your teammates know that you are available for
                                            acquiring new projects.
                                        </Typography>
                                    </Stack>
                                    <Switch defaultChecked />
                                </Stack>
                            </Stack>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
            */}
      <Card>
        <CardContent>
          <Grid
            container
            spacing={3}
          >
            <Grid
              xs={12}
              md={4}
            >
              <Typography variant="h6">Delete Account</Typography>
            </Grid>
            <Grid
              xs={12}
              md={8}
            >
              <Stack
                alignItems="flex-start"
                spacing={3}
              >
                <Typography variant="subtitle1">Delete your account.</Typography>
                <Button
                  color="error"
                  variant="outlined"
                  onClick={() => {
                    setStatusDidClickDeleteAccountButton(true);
                  }}
                  disabled={statusDidClickDeleteAccountButton}
                >
                  Delete account
                </Button>
                {statusDidClickDeleteAccountButton && (
                  <>
                    <Typography variant="subtitle2">
                      To continue, please enter your username and password.
                    </Typography>
                    <TextField
                      label="Username"
                      required
                      fullWidth
                      sx={{
                        flexGrow: 1,
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderStyle: 'dashed',
                        },
                      }}
                      defaultValue={fieldValueDeleteAccountUserName}
                      onChange={(event) => {
                        let valueFrmtd = event.target.value.replace(/\s{2,}/g, ' ').trim();
                        setFieldValueDeleteAccountUserName(valueFrmtd);
                        setStatusIsDeletingAccount(false);
                      }}
                    />
                    <TextField
                      label="Password"
                      required
                      fullWidth
                      sx={{
                        flexGrow: 1,
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderStyle: 'dashed',
                        },
                      }}
                      defaultValue={fieldValueDeleteAccountUserPassword}
                      onChange={(event) => {
                        let valueFrmtd = event.target.value.replace(/\s{2,}/g, ' ').trim();
                        setFieldValueDeleteAccountUserPassword(valueFrmtd);
                        setStatusIsDeletingAccount(false);
                      }}
                    />
                    <Button
                      disabled={statusIsDeletingAccount}
                      type="submit"
                      variant="contained"
                      onClick={() => {
                        let userAccountType =
                          ReduxStore.getState().ejfRequestData[
                            RestApiConstants.RequestUris.LOG_IN_USER
                          ].user.adminAuthenticationKey;
                        console.log(userAccountType);
                        if (
                          userAccountType === 'undefined' &&
                          (typeof fieldValueDeleteAccountUserName === 'undefined' ||
                            fieldValueDeleteAccountUserName === '')
                        ) {
                          setConfGeneralInfoDialogMessage('Please enter your username.');
                        } else if (
                          userAccountType === 'undefined' &&
                          !/^([a-zA-Z0-9]{4,30})$/.test(fieldValueDeleteAccountUserName)
                        ) {
                          setConfGeneralInfoDialogMessage('Username invalid.');
                        } else if (
                          userAccountType === 'undefined' &&
                          (typeof fieldValueDeleteAccountUserPassword === 'undefined' ||
                            fieldValueDeleteAccountUserPassword === '')
                        ) {
                          setConfGeneralInfoDialogMessage('Please enter your password.');
                        } else if (
                          userAccountType === 'undefined' &&
                          !/^([a-zA-Z0-9\!\@\#\$\%\^\&\*\(\)\_\-\;\:]{4,24})$/.test(
                            fieldValueDeleteAccountUserPassword
                          )
                        ) {
                          setConfGeneralInfoDialogMessage('Password invalid.');
                        } else {
                          setStatusIsDeletingAccount(true);

                          EjfApi.makeDeleteUserAccountRequestAsync(
                            fieldValueDeleteAccountUserName,
                            fieldValueDeleteAccountUserPassword,
                            (success, responseBodyJson, userMessage) => {
                              if (success) {
                                setConfGeneralInfoDialogMessage('Your account has been deleted.');
                              } else {
                                setConfGeneralInfoDialogMessage(
                                  'Failed to delete account: ' + userMessage
                                );
                              }
                            }
                          );
                        }
                      }}
                    >
                      Delete Account
                    </Button>
                  </>
                )}
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Stack>
  );
};
