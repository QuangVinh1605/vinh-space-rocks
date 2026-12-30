switch(room){
	case rm_game:
		draw_text(20, 20, "SCORE: " + string(global._score) + " / 1000");
		draw_text(20, 40, "LIVES: " + string(global._lives));
		draw_set_halign(fa_right);
		draw_text_color(room_width - 20, 20, "VINH EDITION", c_aqua, c_aqua, c_aqua, c_aqua, 0.75);
		draw_set_halign(fa_left);
		break;
		
	case rm_start:
		draw_set_halign(fa_center);
		var c = c_aqua;
		draw_text_transformed_color(
			room_width/2, 90, "VINH'S",
			2, 2, 0, c_yellow, c_yellow, c_orange, c_orange, 1
		);
		draw_text_transformed_color(
			room_width/2, 130, "SPACE ROCKS",
			3, 3, 0, c, c, c_fuchsia, c_fuchsia, 1
		);
		draw_text(
			room_width/2, 220,
			@"CUSTOMIZED BY VINH
Score 1000 points to win!

UP / W: thrust forward
LEFT / RIGHT (A/D): rotate ship
SPACE: fire laser

>> PRESS ENTER TO START <<
"
		);
		draw_set_halign(fa_left);
		break;
		
	case rm_win:
		draw_set_halign(fa_center);
		var c = c_lime;
		draw_text_transformed_color(
			room_width/2, 180, @"VICTORY!",
			3, 3, 0, c, c, c_aqua, c_aqua, 1
		);
		draw_text(
			room_width/2, 270,
			@"AWESOME JOB, VINH!
YOU CONQUERED THE ASTEROIDS!
FINAL SCORE: " + string(global._score) + @"

>> PRESS ENTER TO PLAY AGAIN <<"
		);
		draw_set_halign(fa_left);	
		break;
		
	case rm_gameover:
		draw_set_halign(fa_center);
		var c = c_red;
		draw_text_transformed_color(
			room_width/2, 150, "GAME OVER",
			3, 3, 0, c, c, c_orange, c_orange, 1
		);
		draw_text(
			room_width/2, 250,
			"FINAL SCORE: " + string(global._score)
		);
		draw_text(
			room_width/2, 290,
			@"DON'T GIVE UP, VINH!
THE GALAXY NEEDS YOU.

>> PRESS ENTER TO TRY AGAIN <<"
		);
		draw_set_halign(fa_left);		
		break;
}