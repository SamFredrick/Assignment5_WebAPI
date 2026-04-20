import React, { useEffect, useState } from 'react';
import { fetchMovie } from '../actions/movieActions';
import { useDispatch, useSelector } from 'react-redux';
import { Card, ListGroup, ListGroupItem, Form, Button, Table } from 'react-bootstrap';
import { useParams } from 'react-router-dom';

const env = process.env;

const MovieDetail = () => {
  const dispatch = useDispatch();
  const { movieId } = useParams();
  const selectedMovie = useSelector(state => state.movie.selectedMovie);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    dispatch(fetchMovie(movieId));
  }, [dispatch, movieId]);

  const handleSubmitReview = async () => {
    try {
      const response = await fetch(`${env.REACT_APP_API_URL}/reviews`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': localStorage.getItem('token')
        },
        mode: 'cors',
        body: JSON.stringify({
          movieId: selectedMovie._id,
          review: comment,
          rating: Number(rating)
        })
      });
      if (response.ok) {
        setSubmitted(true);
        setComment('');
        setRating(5);
        dispatch(fetchMovie(movieId));
      }
    } catch (e) {
      console.log(e);
    }
  };

  if (!selectedMovie) {
    return <div className="m-3">Loading movie...</div>;
  }

  const avgRating = selectedMovie.avgRating
    ? selectedMovie.avgRating.toFixed(1)
    : 'No ratings yet';

  return (
    <Card className="bg-white text-dark p-4 rounded m-3 shadow">
      <Card.Header className="bg-dark text-white">
        Movie Detail
      </Card.Header>

      {selectedMovie.imageUrl && (
        <Card.Img
          variant="top"
          src={selectedMovie.imageUrl}
          alt={selectedMovie.title}
          style={{ maxHeight: '400px', objectFit: 'cover' }}
          className="mt-3"
        />
      )}

      <ListGroup className="mt-3">
        <ListGroupItem><b>Title:</b> {selectedMovie.title}</ListGroupItem>
        <ListGroupItem><b>Genre:</b> {selectedMovie.genre}</ListGroupItem>
        <ListGroupItem><b>Release Date:</b> {selectedMovie.releaseDate}</ListGroupItem>
        <ListGroupItem><b>Average Rating:</b> ⭐ {avgRating}</ListGroupItem>
        <ListGroupItem>
          <b>Actors:</b>
          {(selectedMovie.actors || []).map((actor, i) => (
            <p key={i} className="mb-1">
              {actor.actorName} as {actor.characterName}
            </p>
          ))}
        </ListGroupItem>
      </ListGroup>

      <Card.Body>
        <h5>Reviews</h5>
        {(selectedMovie.reviews || []).length > 0 ? (
          <Table striped bordered hover size="sm">
            <thead>
              <tr>
                <th>Username</th>
                <th>Rating</th>
                <th>Review</th>
              </tr>
            </thead>
            <tbody>
              {selectedMovie.reviews.map((review, i) => (
                <tr key={i}>
                  <td>{review.username}</td>
                  <td>{review.rating}</td>
                  <td>{review.review}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <p>No reviews yet.</p>
        )}

        <hr />
        <h5>Submit a Review</h5>
        {submitted && <p className="text-success">Review submitted!</p>}
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Rating (0-5)</Form.Label>
            <Form.Control
              type="number"
              min="0"
              max="5"
              value={rating}
              onChange={e => setRating(e.target.value)}
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Comment</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Write your review..."
            />
          </Form.Group>
          <Button variant="dark" onClick={handleSubmitReview}>
            Submit Review
          </Button>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default MovieDetail;