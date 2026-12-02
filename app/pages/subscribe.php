<?php
$back = (string)($_POST['back'] ?? url());
if (strpos($back, BASE) !== 0) $back = url();
if (!csrf_ok()) flash('Your session expired — please try again.', 'err');
elseif (!add_subscriber((string)($_POST['email'] ?? ''), (string)($_POST['source'] ?? 'Website'))) flash('Please enter a valid email address.', 'err');
else flash('Welcome to the sewing table! Check your inbox ♡');
redirect($back);
