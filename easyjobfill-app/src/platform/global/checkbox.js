/*
* File:
*   checkbox.js
* 
* Description:
*   The checkbox
*/

import * as React from 'react';
import {Platform, Text} from 'react-native';
import styled from 'styled-components/native';
import {Icon} from './';
import {AppColors} from '../constants';
import Styles from './styles';

let styles = {
    label: {
        ...Styles.Checkbox.text,
        alignSelf: 'center',
        fontWeight: (Platform.OS === 'ios') ? '600' : 'bold',
        color: AppColors.gray,
        flexWrap: 'wrap',
    }
}

const Checkbox = (props) => {
    return (
        <CheckboxGroupContainer
            activeOpacity={0.65}
            onPress={() => {
                props.onPress()
            }}>
            <CheckboxContainer>
                {
                    props.toggleCheckbox && (
                        <Icon
                            style={{
                                transform: [{ scale: 0.75 }],
                            }}
                            name='check'
                            color={AppColors.lightGrey} />
                    )
                }
            </CheckboxContainer>
            {props.label && (
                <>
                    <Text
                        style={styles.label}>
                        {props.label}
                    </Text>
                </>
            )}
        </CheckboxGroupContainer>
    );
};

const CheckboxGroupContainer = styled.TouchableOpacity`
    flex-direction: row;
    align-items: flex-start;
`;

const CheckboxContainer = styled.View`
    justify-content: center;
    align-items: center;
    width: 22px;
    height: 22px;
    background-color: transparent;
    border-width: 1px;
    border-radius: 6px;
    border-color: ${AppColors.lightGrey};
`;

export default Checkbox;
