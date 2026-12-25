// Only mechanical pivots and finish classes cross the build boundary.
// Headlamps, side repeaters, indicators, tail and reversing lenses have
// separate optical responses even when they share a moving part.
export const joint=[
 'shell','FL','FR','RL','RR','H',
 'left_front','right_front','left_rear','right_rear',
 'left_front_fix','right_front_fix','left_rear_fix','right_rear_fix',
 'springLSleeve','springRSleeve','springLPiston','springRPiston',
 'FL_glass','FR_glass','RL_glass','RR_glass','leftblade','rightblade'
]
export const finish={
 trim:0,enamel:1,paint:2,chrome:3,alloy:4,rubber:5,mirror:6,glass:7,tint:8,roof:9,
 lens:10,bulb:11,ruby:12,tail:13,band:14,amber:15,fog:16,lid:17,texture:18,brake:19,rough:20
}
