import React, { useEffect } from 'react';
import { usePaymentInputs } from 'react-payment-inputs';
import images from 'react-payment-inputs/images';
import { useFormContext, Controller } from 'react-hook-form';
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

export const CreditCardFormMui = (props) => {
  const { meta, getCardNumberProps, getExpiryDateProps, getCVCProps, getCardImageProps } =
    usePaymentInputs();
  const { erroredInputs, touchedInputs } = meta;
  const { register, errors: formErrors, formState, triggerValidation, setValue } = useFormContext();

  const validation = (name, e) => {
    setValue(name, e.target.value, false);
    triggerValidation(name);
  };

  const handleBlur = () => {
    // setValue(`${type}.ccType`, meta.cardType?.displayName);
    console.log('This is blur');
  };

  useEffect(() => {
    register({ name: 'payment.cardnumber' }, { required: 'Enter a card number' });
    register({ name: 'payment.expiry' }, { required: 'Enter an expiry date' });
    register({ name: 'payment.ccv' }, { required: 'Enter a CVC' });
    register({ name: 'payment.accountHolderName' }, { required: 'Name required' });
  }, [register]);

  console.log(meta);

  return (
    <Grid
      container
      spacing={3}
    >
      <Grid
        item
        xs={12}
      >
        <TextField
          {...getCardNumberProps({
            refKey: 'inputRef',
            onChange: validation.bind(null, 'payment.cardnumber'),
          })}
          inputRef={getCardNumberProps({ register }).ref}
          fullWidth
          type="tel"
          label="Credit card number"
          name="payment.cardnumber"
          variant="filled"
          error={
            (erroredInputs.cardNumber && touchedInputs.cardNumber) ||
            !!formErrors?.payment?.cardnumber?.message
          }
          helperText={
            (erroredInputs.cardNumber && touchedInputs.cardNumber && erroredInputs.cardNumber) ||
            formErrors?.payment?.cardnumber?.message
          }
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <svg {...getCardImageProps({ images })} />
              </InputAdornment>
            ),
          }}
        />
      </Grid>
      {/* <Grid item xs={12}>
        <FormControl
          fullWidth
          required
          error={
            (erroredInputs.cardNumber && touchedInputs.cardNumber) ||
            !!formErrors?.cardNumber?.message
          }
        >
          <InputLabel htmlFor="adornment-send-title">Some Text</InputLabel>
          <FilledInput
            id="adornment-send-title"
            type="text"
            inputProps={{
              "data-testid": "nameInput"
            }}
            endAdornment={
              <InputAdornment position="end">
                <svg
                  {...getCardImageProps({
                    images,
                    viewBox: "0 0 200 125",
                    width: "3em",
                    height: "2em"
                  })}
                />
              </InputAdornment>
            }
          />
          <FormHelperText>
            {(erroredInputs.cardNumber &&
              touchedInputs.cardNumber &&
              erroredInputs.cardNumber) ||
              formErrors?.cardNumber?.message}
          </FormHelperText>
        </FormControl>
      </Grid> */}
      <Grid
        item
        xs={6}
      >
        <TextField
          {...getExpiryDateProps({
            refKey: 'inputRef',
            onChange: validation.bind(null, 'payment.expiry'),
          })}
          inputRef={getExpiryDateProps().ref}
          fullWidth
          type="tel"
          label="Expiry date"
          name="payment.expiry"
          variant="filled"
          error={
            (erroredInputs.expiryDate && touchedInputs.expiryDate) ||
            !!formErrors?.payment?.expiry?.message
          }
          helperText={
            (erroredInputs.expiryDate && touchedInputs.expiryDate && erroredInputs.expiryDate) ||
            formErrors?.payment?.expiry?.message
          }
        />
      </Grid>
      <Grid
        item
        xs={6}
      >
        <TextField
          {...getCVCProps({
            refKey: 'inputRef',
            onChange: validation.bind(null, 'payment.cvv'),
            onBlur: handleBlur,
          })}
          inputRef={getCVCProps().ref}
          fullWidth
          type="tel"
          label="CVV"
          name="payment.cvv"
          variant="filled"
          error={(erroredInputs.cvc && touchedInputs.cvc) || !!formErrors?.payment?.ccv?.message}
          helperText={
            (erroredInputs.cvc && touchedInputs.cvc && erroredInputs.cvc) ||
            formErrors?.payment?.ccv?.message
          }
        />
      </Grid>
      <Grid
        item
        xs={12}
      >
        <TextField
          fullWidth
          variant="filled"
          type="text"
          label="Name on Card"
          placeholder="J Smith"
          name="payment.accountHolderName"
          inputRef={register}
          error={!!formErrors.payment?.accountHolderName?.message}
          helperText={formErrors.payment?.accountHolderName?.message}
          onChange={validation.bind(null, 'payment.accountHolderName')}
        />
      </Grid>
      {/* <Grid container spacing={3}>
        <div>{console.log("State", formState)}</div>
      </Grid> */}
    </Grid>
  );
};
