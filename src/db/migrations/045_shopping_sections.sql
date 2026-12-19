-- The shopping's sections redrawn (docs/product/planner.md): Furniture, The
-- car, The pram and Health and care are new, and Out and about is gone. Your
-- own lines in it go to the pram, with the rest of what gets you out the door.

UPDATE `own_line` SET `section` = 'pram' WHERE `list_id` = 'shopping' AND `section` = 'out-and-about';
