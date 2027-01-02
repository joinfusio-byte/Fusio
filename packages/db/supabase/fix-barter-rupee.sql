-- Test campaigns only (seeded ids): writes the rupee sign in the barter text. Safe to run twice.
update campaigns set barter = replace(barter, 'Rs ', '₹')
where id::text like 'd0000000-%' and barter like '%Rs %'
returning title, barter;
