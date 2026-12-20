import * as React from 'react';
import Svg, { Path } from 'react-native-svg';
import { AppColors } from '../../src/platform/constants';

function SvgComponent(props) {
  return (
    <Svg
      viewBox="0 0 200 200"
      width={200}
      height={200}
      {...props}
    >
      <Path
        d="M8.591 7.177a.25.25 0 010-.354l4.616-4.616A1 1 0 1011.793.793L7.177 5.409a.25.25 0 01-.354 0L2.207.793A1 1 0 00.793 2.207l4.616 4.616a.25.25 0 010 .354L.793 11.793a1 1 0 001.414 1.414l4.616-4.616a.25.25 0 01.354 0l4.616 4.616a1 1 0 001.414-1.414z"
        fill="#454555"
        transform="scale(14.28571)"
      />
    </Svg>
  );
}

export default SvgComponent;
