-- Each run gets a fresh database. Exercise the actual moderation trigger and public view.
DO $$
DECLARE
    creator uuid := gen_random_uuid();
    brand uuid;
    review uuid;
BEGIN
    INSERT INTO auth.users(id) VALUES (creator);
    INSERT INTO profiles(id, instagram_handle, platform, niche, follower_band)
    VALUES (creator, 'demo_creator', 'instagram', ARRAY['film'], '5k_10k');
    INSERT INTO brands(name, slug) VALUES ('Sample Studio', 'sample-studio') RETURNING id INTO brand;
    INSERT INTO reviews(reviewer_id, brand_id, reviewer_follower_band, reviewer_niche,
        collab_type, collab_month, collab_year, rate_band, rating_overall, would_work_again, experience_summary)
    VALUES (creator, brand, '5k_10k', ARRAY['film'], 'paid', 4, 2026, '5k_10k', 4, 'yes', 'Synthetic collaboration.')
    RETURNING id INTO review;

    IF EXISTS (SELECT 1 FROM public_reviews WHERE id = review) THEN
        RAISE EXCEPTION 'Pending review was visible';
    END IF;
    UPDATE reviews SET status = 'approved' WHERE id = review;
    IF NOT EXISTS (SELECT 1 FROM public_reviews WHERE id = review AND rating_overall = 4) THEN
        RAISE EXCEPTION 'Approved review was missing';
    END IF;
    UPDATE reviews SET is_removed = true WHERE id = review;
    IF EXISTS (SELECT 1 FROM public_reviews WHERE id = review) THEN
        RAISE EXCEPTION 'Removed review was visible';
    END IF;
END $$;
