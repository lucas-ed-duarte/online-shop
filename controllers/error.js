const path = require('path')

exports.get404 = (req, res) => {
    const user = req.user

    if(user) {
        return user.getCart()
        .then(cart => {
            res.status(404).render(path.join(__dirname, '..', 'views', 'error', '404'), { 
                pageTitle: 'Erro 404', 
                activePage: '404', 
                cart: cart                    
            })
        })
    }
    res.status(404).render(path.join(__dirname, '..', 'views', 'error', '404'), {
        pageTitle: 'Erro 404', 
        activePage: '404', 
        
    })
}

exports.get500 = (err, req, res, next) => {
    const user = req.user

    console.log(err, 'get500')

    if(user) {
        return user.getCart()
        .then(cart => {
            res.status(500).render(path.join(__dirname, '..', 'views', 'error', '500'), { 
                pageTitle: 'Erro 500', 
                activePage: '500', 
                cart: cart                    
            })
        })
    }
    res.status(500).render(path.join(__dirname, '..', 'views', 'error', '500'), {
        pageTitle: 'Erro 500', 
        activePage: '500', 
        
    })
}

