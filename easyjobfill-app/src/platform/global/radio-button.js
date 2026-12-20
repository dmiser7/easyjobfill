import React, { useState } from 'react';
import { Pressable, StyleSheet, View, Text } from 'react-native';
import AppColors from '../constants/app-colors';
import AppStyles from '../constants/app-styles';

export default function RadioButton({ data, onSelect }) {
    const [userOption, setUserOption] = useState(data[0].value);

    const selectHandler = (value) => {
        onSelect(value);
        setUserOption(value);
    };

    const styles = StyleSheet.create({
      option: {
        fontSize: 28,
        color: 'white',
        textAlign: 'center',
      },
      unselected: {
        backgroundColor: AppColors.extraDarkBlue,
        margin: 6,
        marginLeft: 12,
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 10,
      },
      selected: {
        backgroundColor: AppColors.blue,
        margin: 6,
        marginLeft: 12,
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 10,
      },
    });

    return (
        <View
            style={AppStyles.General.horizontalLayout}>
            {
                data.map((item) => {
                    return (
                        <Pressable
                            key={item.id}
                            style={
                                item.value === userOption ? styles.selected : styles.unselected
                            }
                            onPress={() => { selectHandler(item.value); }}>
                            <Text
                                style={{
                                    color: item.value === userOption ? '#fff' : '#c0c0c0'
                                }}>
                                {item.value}
                            </Text>
                        </Pressable>
                    );
                })
            }
        </View>
    );
}