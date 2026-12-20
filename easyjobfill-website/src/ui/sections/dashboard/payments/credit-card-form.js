import { useCallback, useEffect, useState } from 'react';
import { usePaymentInputs } from 'react-payment-inputs';
import images from 'react-payment-inputs/images';
import PropTypes from 'prop-types';
import toast from 'react-hot-toast';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import styled from 'styled-components';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import FilledInput from '@mui/material/FilledInput';
import FormHelperText from '@mui/material/FormHelperText';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReduxStore from 'src/database/new/redux-store';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import { RestApiConstants } from 'src/rest-api/new';
import { useRouter } from 'src/ui/hooks/use-router';
import { GeneralInfoDialog } from 'src/ui/components/general-info-dialog';
import { FileDropzone } from 'src/ui/components/file-dropzone';
import { QuillEditor } from 'src/ui/components/quill-editor';
import { RouterLink } from 'src/ui/components/router-link';
import { paths } from 'src/paths';
import { wait } from 'src/utils/old/wait';
import * as StringUtils from 'src/utils/new/string-utils';

export const CreditCardForm = (props) => {
  const router = useRouter();
  const { paramJobId, paramCandidate, ...other } = props;
  const [configShouldShowCircleLoadingBar, setConfigShouldShowCircleLoadingBar] = useState(false);
  const [generalInfoDialogMessage, setGeneralInfoDialogMessage] = useState();
  const [fieldValueCreditCardNumber, setFieldValueCreditCardNumber] = useState(undefined);
  const [fieldValueCreditCardExpiryDateMmYy, setFieldValueCreditCardExpiryDateMmYy] =
    useState(undefined);
  const [fieldValueCreditCardCvv, setFieldValueCreditCardCvv] = useState(undefined);
  const [fieldValueCreditCardNameOnCard, setFieldValueCreditCardNameOnCard] = useState(undefined);

  const formik = useFormik({
    initialValues: {},
    validationSchema: Yup.object({
      creditCardNumber: Yup.string()
        .label('Credit card number')
        .matches(/^([0-9]{15,16})$/, 'Credit card number is invalid')
        .required('Credit card number is required'),
      creditCardExpiryDateMmYy: Yup.string()
        .label('Credit card expiry date')
        .matches(/^([0-9]{4})$/, 'Credit card expiry date is invalid')
        .required('Credit card expiry date is required'),
      creditCardCvv: Yup.string()
        .label('Credit card CVV')
        .matches(/^([0-9]{3})$/, 'Credit card CVV is invalid')
        .required('Credit card CVV is required'),
      creditCardNameOnCard: Yup.string()
        .label('Name on card')
        .matches(/^([a-zA-Z-\s]{4,80})$/, 'Name on card is invalid')
        .required('Name on card is required'),
    }),
    onSubmit: async (values, helpers) => {},
  });

  const { meta, getCardNumberProps, getExpiryDateProps, getCVCProps, getCardImageProps } =
    usePaymentInputs();
  const { erroredInputs, touchedInputs } = meta;

  useEffect(() => {
    let userObje =
      ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
  }, []);

  // let generalInfoDialogMesg = '';
  // if (typeof statusCurrentCandidateAction === 'undefined') {
  //     generalInfoDialogMesg = generalInfoDialogMessage;
  // } else {
  //     // Change if needed.
  //     generalInfoDialogMesg = generalInfoDialogMessage;
  // }

  return (
    <form
      onSubmit={formik.handleSubmit}
      {...other}
    >
      <Grid
        container
        spacing={3}
      >
        <Grid
          xs={12}
          md={6}
        >
          <TextField
            label="Credit Card Number"
            name="creditCardNumber"
            error={!!(formik.touched.creditCardNumber && formik.errors.creditCardNumber)}
            fullWidth
            helperText={formik.touched.creditCardNumber && formik.errors.creditCardNumber}
            onBlur={formik.handleBlur}
            onChange={(event) => {
              let valFrmtd = event.target.value.replace(/[^0-9]/g, '');
              setFieldValueCreditCardNumber(valFrmtd);
              formik.setFieldValue('creditCardNumber', valFrmtd);
            }}
            required
            value={fieldValueCreditCardNumber}
            inputProps={{
              maxLength: 16,
              inputMode: 'numeric',
              pattern: '[0-9]*',
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <svg {...getCardImageProps({ images })} />
                </InputAdornment>
              ),
            }}
          />
        </Grid>
      </Grid>
      <Grid
        container
        spacing={3}
      >
        <Grid
          xs={12}
          md={6}
        >
          <TextField
            label="Expiry Date (MMYY)"
            name="creditCardExpiryDateMmYy"
            error={
              !!(formik.touched.creditCardExpiryDateMmYy && formik.errors.creditCardExpiryDateMmYy)
            }
            fullWidth
            helperText={
              formik.touched.creditCardExpiryDateMmYy && formik.errors.creditCardExpiryDateMmYy
            }
            onBlur={formik.handleBlur}
            onChange={(event) => {
              let valFrmtd = event.target.value.replace(/[^0-9]/g, '');
              setFieldValueCreditCardExpiryDateMmYy(valFrmtd);
              formik.setFieldValue('creditCardExpiryDateMmYy', valFrmtd);
            }}
            required
            value={fieldValueCreditCardExpiryDateMmYy}
            inputProps={{
              maxLength: 4,
              inputMode: 'numeric',
              pattern: '[0-9]*',
            }}
          />
        </Grid>
        <Grid
          xs={12}
          md={6}
        >
          <TextField
            label="CVV"
            name="creditCardCvv"
            error={!!(formik.touched.creditCardCvv && formik.errors.creditCardCvv)}
            fullWidth
            helperText={formik.touched.creditCardCvv && formik.errors.creditCardCvv}
            onBlur={formik.handleBlur}
            onChange={(event) => {
              let valFrmtd = event.target.value.replace(/[^0-9]/g, '');
              setFieldValueCreditCardCvv(valFrmtd);
              formik.setFieldValue('creditCardCvv', valFrmtd);
            }}
            required
            value={fieldValueCreditCardCvv}
            inputProps={{
              maxLength: 3,
              inputMode: 'numeric',
              pattern: '[0-9]*',
            }}
          />
        </Grid>
      </Grid>
      <Grid
        container
        spacing={3}
      >
        <Grid
          xs={12}
          md={6}
        >
          <TextField
            label="Name on Card"
            name="creditCardNameOnCard"
            error={!!(formik.touched.creditCardNameOnCard && formik.errors.creditCardNameOnCard)}
            fullWidth
            helperText={formik.touched.creditCardNameOnCard && formik.errors.creditCardNameOnCard}
            onBlur={formik.handleBlur}
            onChange={(event) => {
              let valFrmtd = event.target.value.replace(/[^a-zA-Z-\s]/g, '');
              setFieldValueCreditCardNameOnCard(valFrmtd);
              formik.setFieldValue('creditCardNameOnCard', valFrmtd);
            }}
            required
            value={fieldValueCreditCardNameOnCard}
          />
        </Grid>
      </Grid>
      <div style={{ height: '38px' }} />
      <Button
        type="submit"
        variant="contained"
        onClick={() => {
          let data = {
            cardNumber: fieldValueCreditCardNumber,
            cardExpiryDateMmYy: fieldValueCreditCardExpiryDateMmYy,
            cardCvv: fieldValueCreditCardCvv,
            cardNameOnCard: fieldValueCreditCardNameOnCard,
          };
          props.onSubmitButtonClick(data);
        }}
      >
        Submit Payment
      </Button>
    </form>
  );
};

CreditCardForm.propTypes = {
  paramCandidate: PropTypes.object.isRequired,
};
