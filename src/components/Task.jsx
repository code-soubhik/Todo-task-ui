import React from 'react'

const Task = (props) => {
    return (
        <div onSubmit={props.handleDelete} className='px-2 mb-3 input-group'>
            <input type="text" title={props.task.todo} className="form-control outline-secondary" disabled placeholder={props.task.todo} aria-label={props.task.todo} />
            <button className="btn btn-secondary " style={{ width: "20%" }} type="submit" onClick={props.handleDelete}>Del</button>
        </div>
    )
}

export default Task